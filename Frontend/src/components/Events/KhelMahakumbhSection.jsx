import { useEffect, useState } from 'react';
import { RiCalendarLine, RiExternalLinkLine, RiMapPinLine, RiRefreshLine, RiSearchLine, RiTrophyLine } from 'react-icons/ri';
import api from '../../api/apiConfig';

const sportUrl = (ev) => {
  if (ev?.url && ev.url.includes('/sports/')) return ev.url;
  const raw = String(ev?.sport || ev?.name || ev?.title || '').toLowerCase().trim();
  const cat = String(ev?.category || '').toLowerCase().trim();
  const map = { aquatics: 'swimming', 'canoe / kayak': 'canoe-sprint', cycling: 'road-cycling', 'baseball / softball': cat.includes('soft') ? 'softball' : 'baseball', 'kho kho': 'kho-kho' };
  const slug = map[raw] || raw.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return slug ? `https://khelmahakumbhhr.in/sports/${slug}` : 'https://khelmahakumbhhr.in/sports';
};

export default function KhelMahakumbhSection() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'handball'
  const [query, setQuery] = useState('');

  const load = async (refresh = false) => {
    setLoading(true);
    try {
      const res = await api.get(refresh ? '/khel-mahakumbh?refresh=1' : '/khel-mahakumbh');
      setData(res.data || null);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(false);
  }, []);

  const events = (data?.events || []).filter((ev) => {
    if (filter === 'handball' && !String(ev.sport).toLowerCase().includes('handball')) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (
        String(ev.sport || '').toLowerCase().includes(q) ||
        String(ev.venue || '').toLowerCase().includes(q) ||
        String(ev.discipline || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <section id="khel-mahakumbh" style={{ maxWidth: '1200px', margin: '48px auto', padding: '0 16px' }}>
      <div style={{
        background: 'linear-gradient(135deg, #071521 0%, #0f2f46 100%)',
        color: '#fff', borderRadius: '24px', padding: '28px', marginBottom: '24px',
        display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <span style={{
            display: 'inline-flex', alignItems: 'center', gap: '6px',
            background: 'rgba(247, 210, 41, 0.16)', color: '#f7d229',
            padding: '4px 12px', borderRadius: '999px', fontSize: '11px', fontWeight: 700, letterSpacing: '0.06em'
          }}>
            <RiTrophyLine /> {data?.source === 'live' ? 'LIVE SYNCED' : 'OFFICIAL SCHEDULE'}
          </span>
          <h2 style={{ fontSize: '26px', margin: '10px 0 4px', color: '#fff' }}>
            {data?.title || 'Khel Mahakumbh Haryana 2026'}
          </h2>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: '14px' }}>
            Competition schedule from khelmahakumbhhr.in · {data?.dates || '20–28 December 2026'} ({data?.count || 0} sports)
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => load(true)}
            disabled={loading}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              background: 'rgba(255,255,255,0.12)', color: '#fff', border: '1px solid rgba(255,255,255,0.22)',
              borderRadius: '12px', padding: '10px 16px', fontSize: '13px', fontWeight: 600, cursor: 'pointer'
            }}
          >
            <RiRefreshLine /> {loading ? 'Refreshing...' : 'Refresh'}
          </button>
          <a
            href={data?.sourceUrl || 'https://khelmahakumbhhr.in/schedule'}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: '6px',
              background: '#f7d229', color: '#071521', textDecoration: 'none',
              borderRadius: '12px', padding: '10px 16px', fontSize: '13px', fontWeight: 700
            }}
          >
            Official Website <RiExternalLinkLine />
          </a>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center', marginBottom: '20px' }}>
        <button
          type="button"
          onClick={() => setFilter('all')}
          style={{
            padding: '8px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            border: filter === 'all' ? 'none' : '1px solid #cbd5e1',
            background: filter === 'all' ? '#0f2f46' : '#fff',
            color: filter === 'all' ? '#fff' : '#334155'
          }}
        >
          All Sports ({data?.count || 0})
        </button>
        <button
          type="button"
          onClick={() => setFilter('handball')}
          style={{
            padding: '8px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 600, cursor: 'pointer',
            border: filter === 'handball' ? 'none' : '1px solid #cbd5e1',
            background: filter === 'handball' ? '#1595ff' : '#fff',
            color: filter === 'handball' ? '#fff' : '#0f2f46'
          }}
        >
          Handball Only
        </button>
        <div style={{ position: 'relative', flex: '1', minWidth: '220px', maxWidth: '340px' }}>
          <RiSearchLine style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search sport or venue..."
            style={{
              width: '100%', padding: '9px 12px 9px 36px', borderRadius: '999px',
              border: '1px solid #cbd5e1', fontSize: '13px', boxSizing: 'border-box'
            }}
          />
        </div>
      </div>

      {loading && !data ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>Loading Khel Mahakumbh competitions...</div>
      ) : events.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b', background: '#f8fafc', borderRadius: '16px' }}>
          No matching competitions found.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '16px' }}>
          {events.map((ev, i) => (
            <article
              key={`${ev.sport}-${ev.discipline}-${i}`}
              style={{
                background: ev.isHandball ? '#eff6ff' : '#fff',
                border: ev.isHandball ? '2px solid #1595ff' : '1px solid #e2e8f0',
                borderRadius: '18px', padding: '18px',
                display: 'flex', flexDirection: 'column', gap: '8px',
                boxShadow: '0 6px 20px rgba(15,23,42,0.04)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                <span style={{
                  fontSize: '11px', fontWeight: 700, textTransform: 'uppercase',
                  color: ev.isHandball ? '#1595ff' : '#64748b'
                }}>
                  {ev.isHandball ? 'Featured · HKN Focus' : ev.discipline}
                </span>
                <span style={{
                  fontSize: '11px', fontWeight: 700, background: '#f1f5f9',
                  color: '#0f2f46', padding: '3px 8px', borderRadius: '999px'
                }}>
                  {ev.sessions}
                </span>
              </div>
              <h3 style={{ margin: '2px 0 0', fontSize: '18px', color: '#0f172a' }}>{ev.sport}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#475569' }}>
                <RiMapPinLine /> <span>{ev.venue}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#475569' }}>
                <RiCalendarLine /> <span>{ev.days}</span>
              </div>
              <a
                href={sportUrl(ev)}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  marginTop: 'auto', paddingTop: '8px', display: 'inline-flex', alignItems: 'center',
                  gap: '5px', fontSize: '13px', fontWeight: 700, color: '#0f4c81', textDecoration: 'none'
                }}
              >
                View Official Schedule <RiExternalLinkLine />
              </a>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
