const axios = require('axios');
require('dotenv').config();

// We will add the actual Google Script URL from .env or directly once you generate it
const GOOGLE_SCRIPT_URL = process.env.GOOGLE_SCRIPT_URL || 'YOUR_GOOGLE_SCRIPT_URL_HERE';

const sendViaProxy = async (to, subject, htmlContent) => {
    try {
        const response = await axios.post(GOOGLE_SCRIPT_URL, null, {
            params: {
                to: to,
                subject: subject,
                message: htmlContent
            }
        });

        if (response.data && response.data.success) {
            return { success: true };
        }
        return { success: false, error: response.data?.error || 'Unknown proxy error' };
    } catch (err) {
        return { success: false, error: err.message };
    }
};

const sendResolutionEmail = async (to, userName) => {
    const subject = 'Your Query has been Resolved - HKCA';

    // As per your required template
    const htmlContent = `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 10px; max-width: 600px; margin: auto; line-height: 1.6;">
            <p>Dear ${userName},</p>
            <p>Thank you for visiting the Association’s website and submitting your query.</p>
            <p>We are pleased to inform you that the documents requested by you have been prepared and provided accordingly. Your request has been duly attended to and the matter now stands resolved.</p>
            <p>We appreciate your patience and cooperation.</p>
            <br/>
            <p>Best wishes</p>
            <p><strong>Haryana Kayaking and Canoeing Association</strong></p>
        </div>
    `;

    const result = await sendViaProxy(to, subject, htmlContent);
    if (result.success) {
        console.log(`[Email Service] Resolution email sent successfully to ${to}`);
        return true;
    } else {
        console.error(`[Email Service] Resolution email failed for ${to}:`, result.error);
        return false;
    }
};


const sendEventStatusEmail = async (to, info = {}) => {
    const {
        name = 'Athlete',
        eventTitle = 'HKN Sarsa Event',
        date = '',
        reportingTime = '',
        startTime = '',
        venue = 'HKN Sarsa',
        status = 'confirmed',
        reason = '',
        playerId = ''
    } = info;
    if (!to) return false;

    const isApproved = status === 'confirmed';
    const subject = isApproved
        ? `Invitation: ${eventTitle} — HKN Sarsa`
        : `Update on Your Registration: ${eventTitle} — HKN Sarsa`;

    const dateStr = date ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBA';
    const htmlContent = isApproved
        ? `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
            <div style="background: #0b223d; padding: 20px 24px; color: #ffffff;">
                <h2 style="margin: 0; color: #f7d229;">HKN Sarsa</h2>
                <p style="margin: 4px 0 0; font-size: 13px; color: #cbd5e1;">Event Registration Confirmed</p>
            </div>
            <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
                <p>Dear <strong>${name}</strong>,</p>
                <p>Congratulations! Your registration for <strong>${eventTitle}</strong> has been verified and confirmed by the coach. You are warmly invited to participate.</p>
                <div style="background: #f8fafc; border-left: 4px solid #f7d229; padding: 14px 16px; border-radius: 6px; margin: 16px 0;">
                    <p style="margin: 4px 0;"><strong>Event:</strong> ${eventTitle}</p>
                    <p style="margin: 4px 0;"><strong>Date:</strong> ${dateStr}</p>
                    ${reportingTime ? `<p style="margin: 4px 0;"><strong>Reporting Time:</strong> ${reportingTime}</p>` : ''}
                    ${startTime ? `<p style="margin: 4px 0;"><strong>Start Time:</strong> ${startTime}</p>` : ''}
                    <p style="margin: 4px 0;"><strong>Venue:</strong> ${venue}</p>
                    ${playerId ? `<p style="margin: 4px 0;"><strong>Player ID:</strong> ${playerId}</p>` : ''}
                </div>
                <p>Please arrive on time with your valid identity proof.</p>
                <p style="margin-top: 20px;">Best wishes,<br/><strong>HKN Sarsa (Handball Khel Nursery)</strong></p>
            </div>
        </div>`
        : `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
            <div style="background: #0b223d; padding: 20px 24px; color: #ffffff;">
                <h2 style="margin: 0; color: #f7d229;">HKN Sarsa</h2>
                <p style="margin: 4px 0 0; font-size: 13px; color: #cbd5e1;">Event Registration Update</p>
            </div>
            <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
                <p>Dear <strong>${name}</strong>,</p>
                <p>Thank you for applying for <strong>${eventTitle}</strong>. Unfortunately, your registration request could not be approved at this time.</p>
                ${reason ? `<div style="background: #fef2f2; border-left: 4px solid #ef4444; padding: 12px 16px; border-radius: 6px; margin: 16px 0;"><strong>Reason:</strong> ${reason}</div>` : ''}
                <p>If you believe this is a mistake or need help, please contact the HKN Sarsa coach team.</p>
                <p style="margin-top: 20px;">Regards,<br/><strong>HKN Sarsa (Handball Khel Nursery)</strong></p>
            </div>
        </div>`;

    const result = await sendViaProxy(to, subject, htmlContent);
    if (result.success) {
        console.log(`[Email Service] Event ${status} email sent to ${to}`);
        return true;
    }
    console.error(`[Email Service] Event ${status} email failed for ${to}:`, result.error);
    return false;
};


const sendEventOtpEmail = async (to, otp, eventTitle = 'HKN Sarsa Event') => {
    if (!to || !otp) return false;
    const subject = `Your OTP for ${eventTitle} — HKN Sarsa`;
    const htmlContent = `
        <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; border: 1px solid #e2e8f0; border-radius: 10px; overflow: hidden;">
            <div style="background: #0b223d; padding: 18px 22px; color: #ffffff;">
                <h2 style="margin: 0; color: #f7d229;">HKN Sarsa</h2>
                <p style="margin: 4px 0 0; font-size: 12px; color: #cbd5e1;">Email Verification OTP</p>
            </div>
            <div style="padding: 24px; color: #1e293b; line-height: 1.6;">
                <p>Use this One-Time Password (OTP) to verify your email for <strong>${eventTitle}</strong>:</p>
                <div style="background: #f8fafc; border: 2px dashed #0b223d; border-radius: 8px; text-align: center; padding: 14px; margin: 18px 0;">
                    <span style="font-size: 28px; font-weight: 800; letter-spacing: 8px; color: #0b223d;">${otp}</span>
                </div>
                <p style="font-size: 12px; color: #64748b;">This OTP is valid for 10 minutes. Do not share it with anyone.</p>
            </div>
        </div>`;
    const result = await sendViaProxy(to, subject, htmlContent);
    if (result.success) {
        console.log(`[Email Service] OTP email sent to ${to}`);
        return true;
    }
    console.error(`[Email Service] OTP email failed for ${to}:`, result.error);
    return false;
};

const sendAccountStatusEmail = async (to, name = 'Member', role = 'player', status = 'verified', note = '') => {
    if (!to) return false;
    const isApproved = status === 'verified';
    const roleLabel = role === 'open_event_player' ? 'Open Event Player' : role === 'club' ? 'Club' : ['athlete', 'player', 'user'].includes(role) ? 'Player' : String(role || 'member').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const subject = isApproved ? `Account Verified (${roleLabel}) — HKN Sarsa` : `Account Verification Update — HKN Sarsa`;
    const safeNote = String(note || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const htmlContent = `<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;"><div style="background:#0b223d;padding:18px 22px;color:#fff;"><h2 style="margin:0;color:#f7d229;">HKN Sarsa</h2><p style="margin:4px 0 0;font-size:12px;color:#cbd5e1;">Handball Khel Nursery — Account Verification</p></div><div style="padding:24px;color:#1e293b;line-height:1.6;"><p>Hello <strong>${name}</strong>,</p><p>${isApproved ? `Congratulations! Your <strong>${roleLabel}</strong> account has been <strong style="color:#15803d;">verified and approved</strong> by the HKN Sarsa Coach. You can now log in and access your portal features.` : `Your <strong>${roleLabel}</strong> account verification request was <strong style="color:#b91c1c;">not approved</strong> at this time.`}</p>${safeNote ? `<div style="background:#f8fafc;border-left:4px solid #f7d229;padding:12px 14px;margin:14px 0;font-size:13px;"><strong>Coach Note:</strong> ${safeNote}</div>` : ''}<p style="font-size:12px;color:#64748b;margin-top:20px;">Best regards,<br/><strong>HKN Sarsa — Handball Khel Nursery</strong></p></div></div>`;
    const result = await sendViaProxy(to, subject, htmlContent);
    return !!result.success;
};

const sendNewOpenEventEmail = async (to, name = 'Player', ev = {}) => {
    if (!to || !ev?.title) return false;
    const dt = ev.date ? new Date(ev.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'TBA';
    const dl = ev.registrationDeadline ? new Date(ev.registrationDeadline).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    const link = `https://bnhknsarsa.netlify.app/events/${ev._id || ''}`;
    const subject = `New Open Event: ${ev.title} — HKN Sarsa`;
    const htmlContent = `<div style="font-family:Arial,sans-serif;max-width:540px;margin:auto;border:1px solid #e2e8f0;border-radius:10px;overflow:hidden;"><div style="background:#0b223d;padding:18px 22px;color:#fff;"><h2 style="margin:0;color:#f7d229;">HKN Sarsa</h2><p style="margin:4px 0 0;font-size:12px;color:#cbd5e1;">New Open Event Announcement</p></div><div style="padding:24px;color:#1e293b;line-height:1.6;"><p>Hello <strong>${name}</strong>,</p><p>A new open event is now live for registration:</p><div style="background:#f8fafc;border-left:4px solid #f7d229;padding:12px 14px;margin:14px 0;font-size:13px;"><strong>${ev.title}</strong><br/>Date: ${dt}${ev.venue ? ` • Venue: ${ev.venue}` : ''}${ev.ageCategory ? `<br/>Category: ${ev.ageCategory}` : ''}${ev.genderCategory ? ` • ${ev.genderCategory}` : ''}${dl ? `<br/>Deadline: ${dl}` : ''}</div><a href="${link}" style="display:inline-block;padding:10px 18px;background:#0b223d;color:#f7d229;text-decoration:none;border-radius:8px;font-weight:bold;font-size:13px;">View &amp; Register</a></div></div>`;
    return !!(await sendViaProxy(to, subject, htmlContent)).success;
};

module.exports = { sendResolutionEmail, sendEventStatusEmail, sendEventOtpEmail, sendAccountStatusEmail, sendNewOpenEventEmail };


