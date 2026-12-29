import React, { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/apiConfig';

const AuthContext = createContext();

const LOCAL_USERS_KEY = 'hknSarsaUsers';
const LOCAL_ACTIVE_KEY = 'hknSarsaActiveUser';
const LATEST_REG_KEY = 'hknSarsaLatestRegistration';

const readJson = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuthStatus = async () => {
      try {
        const response = await api.get('/auth/me');
        setUser(response.data);
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem(LOCAL_ACTIVE_KEY);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuthStatus();
  }, []);

  const login = async (username, password) => {
    try {
      const response = await api.post('/auth/login', { username, password });
      const { token, ...userData } = response.data;
      if (token) localStorage.setItem('token', token);
      localStorage.removeItem(LOCAL_ACTIVE_KEY);
      localStorage.removeItem(LATEST_REG_KEY);
      setUser(userData);
      return { success: true };
    } catch (error) {
      const localUsers = readJson(LOCAL_USERS_KEY, []);
      const identifier = String(username || '').trim().toLowerCase();
      const localAccount = localUsers.find((u) => u.email?.toLowerCase() === identifier);
      const matched = localAccount?.password === password ? localAccount : null;

      if (matched) {
        const { password: _, ...safeUser } = matched;
        const latestReg = readJson(LATEST_REG_KEY, null);
        const restoredPhoto =
          safeUser.registration?.photo ||
          safeUser.documents?.photograph ||
          (latestReg?.memberId === safeUser.registration?.memberId ? latestReg?.photo : '') ||
          '';
        if (restoredPhoto) {
          safeUser.documents = { ...(safeUser.documents || {}), photograph: restoredPhoto };
          if (safeUser.registration) safeUser.registration = { ...safeUser.registration, photo: restoredPhoto };
        }
        try {
          localStorage.setItem(LOCAL_ACTIVE_KEY, JSON.stringify(safeUser));
        } catch {}
        localStorage.setItem(LATEST_REG_KEY, JSON.stringify(safeUser.registration));
        setUser(safeUser);
        return { success: true };
      }

      const rawMsg = String(error.response?.data?.message || '');
      const status = error.response?.status;
      const isTechnicalError =
        !error.response ||
        status >= 500 ||
        /ssl|tls|openssl|mongo|econn|network|timeout|socket|error:[0-9a-f]+|rec_layer/i.test(rawMsg);

      let friendlyMessage = 'Incorrect email or password. Please check your details and try again.';
      let code = '';
      if (isTechnicalError) {
        friendlyMessage = 'Unable to sign in right now due to a server connection issue. Please try again in a few minutes.';
      } else if (!localAccount && error.response?.data?.code === 'ACCOUNT_NOT_REGISTERED') {
        friendlyMessage = error.response.data.message;
        code = 'ACCOUNT_NOT_REGISTERED';
      } else if (rawMsg && rawMsg.length < 100) {
        friendlyMessage = rawMsg;
      }

      return {
        success: false,
        message: friendlyMessage,
        code,
      };
    }
  };

  const register = async (formData) => {
    try {
      const response = await api.post('/auth/register', formData);
      const { token, eventRegistration, ...userData } = response.data;
      if (token) localStorage.setItem('token', token);
      setUser(userData);
      return { success: true, eventRegistration: eventRegistration || null };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed',
      };
    }
  };

  const registerLocalUser = ({ email, password, registrationData }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const nameParts = (registrationData.name || '').trim().split(/\s+/);
    const localUsers = readJson(LOCAL_USERS_KEY, []);

    const safeUser = {
      isLocalHknUser: true,
      username: registrationData.name || normalizedEmail,
      email: normalizedEmail,
      role: registrationData.role || 'player',
      isVerified: false,
      verificationStatus: 'pending',
      createdAt: registrationData.submittedAt || new Date().toISOString(),
      personalInfo: {
        firstName: nameParts[0] || '',
        lastName: nameParts.slice(1).join(' ') || '',
        gender: registrationData.gender || '',
        bloodGroup: registrationData.bloodGroup || '',
        birthDate: registrationData.dob || '',
      },
      guardianInfo: {
        fatherName: registrationData.fatherName || '',
        motherName: registrationData.motherName || '',
      },
      contactInfo: {
        email: normalizedEmail,
        phone: registrationData.phone || '',
        address: {
          line1: registrationData.address || '',
          city: registrationData.villageCity || '',
        },
      },
      documents: {
        photograph: registrationData.photo || '',
      },
      registration: registrationData,
    };

    // Keep the compressed photo (~20KB) so it always appears on the ID card after reload/re-login
    const updatedUsers = [
      ...localUsers.filter((u) => u.email?.toLowerCase() !== normalizedEmail),
      { ...safeUser, password },
    ];

    const safeSet = (k, v) => {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch (err) {
        console.warn('localStorage full for', k, err);
      }
    };

    safeSet(LOCAL_USERS_KEY, updatedUsers);
    try {
      localStorage.setItem(LOCAL_ACTIVE_KEY, JSON.stringify(safeUser));
    } catch {
      safeSet(LOCAL_ACTIVE_KEY, { ...safeUser, documents: { photograph: '' }, registration: { ...registrationData, photo: '' } });
    }
    try {
      localStorage.setItem(LATEST_REG_KEY, JSON.stringify(registrationData));
    } catch {
      safeSet(LATEST_REG_KEY, { ...registrationData, photo: '' });
    }

    setUser(safeUser);
    return { success: true };
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout API error (clearing local session anyway):', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem(LOCAL_ACTIVE_KEY);
      localStorage.removeItem(LATEST_REG_KEY);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, registerLocalUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
