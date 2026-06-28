import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { getSetting, setSetting } from '../db';
import './Login.css';

// مبدل اعداد فارسی و عربی به انگلیسی جهت رفع باگ کیبورد موبایل
const toEnglishDigits = (str) => {
  if (!str) return '';
  const strStr = String(str);
  const persianDigits = [/۰/g, /۱/g, /۲/g, /۳/g, /۴/g, /۵/g, /۶/g, /۷/g, /۸/g, /۹/g];
  const arabicDigits = [/٠/g, /١/g, /٢/g, /٣/g, /٤/g, /٥/g, /٦/g, /٧/g, /٨/g, /٩/g];
  let result = strStr;
  for (let i = 0; i < 10; i++) {
    result = result.replace(persianDigits[i], i).replace(arabicDigits[i], i);
  }
  return result;
};

const Login = ({ onLoginSuccess, toggleFullscreen, isFullscreen, theme: propTheme, setTheme: propSetTheme }) => {
  const [userCode, setUserCode] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showServerConfig, setShowServerConfig] = useState(false);
  const [serverUrl, setServerUrl] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  
  // مدیریت تم اختصاصی هماهنگ با ThemeToggle
  const [localTheme, setLocalTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  const theme = propTheme !== undefined ? propTheme : localTheme;
  const setTheme = propSetTheme !== undefined ? propSetTheme : setLocalTheme;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  useEffect(() => {
    const enterFullscreen = () => {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().catch((err) => {
            console.log("Fullscreen request ignored or blocked:", err);
          });
        }
      }
      // Remove listener after first attempt
      document.removeEventListener('click', enterFullscreen);
      document.removeEventListener('touchstart', enterFullscreen);
    };

    document.addEventListener('click', enterFullscreen);
    document.addEventListener('touchstart', enterFullscreen);

    return () => {
      document.removeEventListener('click', enterFullscreen);
      document.removeEventListener('touchstart', enterFullscreen);
    };
  }, []);

  useEffect(() => {
    // بارگذاری مقادیر پیش‌فرض
    const loadDefaults = async () => {
      const savedUser = await getSetting('saved_user_code', '');
      setUserCode(savedUser);
      
      const currentServer = await getSetting('urlServer', '');
      setServerUrl(currentServer);
    };
    loadDefaults();
  }, []);

  const handleSaveServer = async () => {
    if (!serverUrl) return;
    let url = serverUrl.trim();
    if (!url.endsWith('/')) {
      url += '/';
    }
    await setSetting('urlServer', url);
    setServerUrl(url);
    setShowServerConfig(false);
    setErrorMsg('آدرس سرور با موفقیت به روز شد.');
    setTimeout(() => setErrorMsg(''), 3000);
  };

  const handleLogin = async (e) => {
    if (e) e.preventDefault();
    
    // درخواست تمام‌صفحه شدن با استفاده از تعامل کاربر (کلیک روی دکمه ورود)
    if (!isFullscreen && toggleFullscreen) {
      toggleFullscreen();
    }

    if (!userCode || !password) {
      setErrorMsg('لطفاً کد کاربری و رمز عبور را وارد کنید.');
      return;
    }

    const normalizedUser = toEnglishDigits(userCode.trim());
    const normalizedPass = toEnglishDigits(password.trim());

    setLoading(true);
    setErrorMsg('');

    try {
      // ۱. بررسی ورود آفلاین با لیست ویزیتورهای کش شده
      const cachedVisitors = await getSetting('visitors_list', []);
      const matchedVisitor = cachedVisitors.find(
        (v) => v.codeVisitor === normalizedUser && v.passWord === normalizedPass
      );

      if (matchedVisitor) {
        console.log('Offline login successful:', matchedVisitor);
        const userData = {
          code: matchedVisitor.codeVisitor,
          userName: matchedVisitor.tilteVisitor,
          dbName: matchedVisitor.dbName,
          nameFa: matchedVisitor.nameFa,
          val: '1',
          isOffline: true
        };
        await setSetting('active_user', userData);
        if (rememberMe) {
          await setSetting('saved_user_code', normalizedUser);
        } else {
          await setSetting('saved_user_code', '');
        }
        setLoading(false);
        onLoginSuccess(userData);
        return;
      }

      // ۲. تلاش برای ورود آنلاین
      const baseUrl = await getSetting('urlServer', '');
      const loginUrl = `${baseUrl}User/getUser?user=${normalizedUser}&pass=${normalizedPass}`;
      console.log(`📡 Attempting online login to: ${loginUrl}`);

      const onlineRes = await api.loginOnline(normalizedUser, normalizedPass);
      
      if (onlineRes && String(onlineRes.val) === '1') {
        const userData = {
          code: onlineRes.code.toString(),
          userName: onlineRes.userName,
          dbName: onlineRes.dbName,
          nameFa: onlineRes.nameFa,
          val: onlineRes.val,
          companyName: onlineRes.companyName,
          orderTabletOffline: onlineRes.orderTabletOffline,
          isOffline: false
        };

        // ذخیره اطلاعات و نشست
        await setSetting('active_user', userData);
        if (rememberMe) {
          await setSetting('saved_user_code', userCode);
        } else {
          await setSetting('saved_user_code', '');
        }
        
        // بروزرسانی لیست ویزیتورها برای لاگین آفلاین بعدی
        try {
          const visitors = await api.getVisitors();
          if (visitors && Array.isArray(visitors)) {
            await setSetting('visitors_list', visitors);
          }
        } catch (err) {
          console.warn('Failed to cache visitors list:', err);
        }

        setLoading(false);
        onLoginSuccess(userData);
      } else {
        setLoading(false);
        setErrorMsg(onlineRes?.msg || 'کد کاربری یا رمز عبور اشتباه است.');
      }
    } catch (error) {
      console.error('Login error:', error);
      setLoading(false);
      setErrorMsg('ارتباط با سرور برقرار نشد. لطفاً اتصال اینترنت خود را بررسی کنید.');
    }
  };

  return (
    <div className="login-screen-wrapper">

      {/* گرافیک پس‌زمینه سمت چپ: کارتن، کامیون پخش، نمودار و تخته شاسی */}
      <div className="login-bg-left-graphic">
        <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* تخته شاسی نمودار */}
          <g opacity="0.8">
            <rect x="50" y="30" width="160" height="220" rx="15" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.3"/>
            <rect x="50" y="30" width="160" height="220" rx="15" fill="url(#clay-grad-1)"/>
            {/* گیره بالای تخته */}
            <rect x="100" y="15" width="60" height="25" rx="6" fill="#334155" stroke="#3b82f6" strokeWidth="1.5" strokeOpacity="0.4"/>
            {/* ستون‌های نمودار داخل تخته شاسی */}
            <rect x="80" y="160" width="16" height="60" rx="3" fill="#3b82f6" fillOpacity="0.3" stroke="#3b82f6" strokeWidth="1.5" strokeOpacity="0.5"/>
            <rect x="105" y="110" width="16" height="110" rx="3" fill="#3b82f6" fillOpacity="0.4" stroke="#3b82f6" strokeWidth="1.5" strokeOpacity="0.6"/>
            <rect x="130" y="70" width="16" height="150" rx="3" fill="#3b82f6" fillOpacity="0.5" stroke="#3b82f6" strokeWidth="1.5" strokeOpacity="0.7"/>
            <rect x="155" y="130" width="16" height="90" rx="3" fill="#3b82f6" fillOpacity="0.3" stroke="#3b82f6" strokeWidth="1.5" strokeOpacity="0.5"/>
          </g>

          {/* کامیون پخش کالا سه بعدی */}
          <g opacity="0.85" transform="translate(140, 110)">
            <ellipse cx="100" cy="135" rx="75" ry="15" fill="rgba(0,0,0,0.5)"/>
            {/* بار عقب */}
            <rect x="10" y="15" width="110" height="95" rx="8" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.3"/>
            <rect x="10" y="15" width="110" height="95" rx="8" fill="url(#clay-grad-2)"/>
            {/* کابین جلو */}
            <path d="M120 40 L165 40 L185 70 L185 110 L120 110 Z" fill="#334155" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.3"/>
            <path d="M120 40 L165 40 L185 70 L185 110 L120 110 Z" fill="url(#clay-grad-3)"/>
            {/* شیشه کابین */}
            <path d="M130 48 L160 48 L172 68 L130 68 Z" fill="#0f172a" fillOpacity="0.6" stroke="#3b82f6" strokeWidth="1.5" strokeOpacity="0.4"/>
            {/* چراغ جلو */}
            <rect x="175" y="90" width="12" height="14" rx="2" fill="#3b82f6" fillOpacity="0.8"/>
            {/* چرخ‌ها */}
            <circle cx="45" cy="115" r="20" fill="#090d16" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.4"/>
            <circle cx="45" cy="115" r="8" fill="#1e293b"/>
            <circle cx="145" cy="115" r="20" fill="#090d16" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.4"/>
            <circle cx="145" cy="115" r="8" fill="#1e293b"/>
          </g>

          {/* کارتن‌ها و بارهای روی هم چیده شده */}
          <g opacity="0.9" transform="translate(10, 160)">
            <rect x="20" y="50" width="65" height="55" rx="6" fill="#1e293b" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.3"/>
            <rect x="20" y="50" width="65" height="55" rx="6" fill="url(#clay-grad-1)"/>
            <path d="M20 78 L85 78 M52 50 L52 105" stroke="#3b82f6" strokeWidth="1.5" strokeOpacity="0.4"/>
            <rect x="75" y="65" width="55" height="45" rx="5" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.8" strokeOpacity="0.25"/>
            <rect x="75" y="65" width="55" height="45" rx="5" fill="url(#clay-grad-2)"/>
            <rect x="40" y="10" width="55" height="45" rx="5" fill="#1e293b" stroke="#3b82f6" strokeWidth="1.8" strokeOpacity="0.3"/>
            <rect x="40" y="10" width="55" height="45" rx="5" fill="url(#clay-grad-3)"/>
            <path d="M40 32 L95 32 M67 10 L67 55" stroke="#3b82f6" strokeWidth="1.2" strokeOpacity="0.35"/>
          </g>

          <defs>
            <linearGradient id="clay-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(59, 130, 246, 0.15)"/>
              <stop offset="100%" stopColor="rgba(30, 41, 59, 0.8)"/>
            </linearGradient>
            <linearGradient id="clay-grad-2" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(59, 130, 246, 0.2)"/>
              <stop offset="100%" stopColor="rgba(15, 23, 42, 0.9)"/>
            </linearGradient>
            <linearGradient id="clay-grad-3" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="rgba(99, 102, 241, 0.25)"/>
              <stop offset="100%" stopColor="rgba(15, 23, 42, 0.9)"/>
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* گرافیک پس‌زمینه سمت راست: لوکیشن و مسیر نقشه */}
      <div className="login-bg-right-graphic">
        <svg viewBox="0 0 400 300" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* خطوط پس‌زمینه نقشه */}
          <g opacity="0.7">
            <path d="M50 80 L350 80 M50 140 L350 140 M50 200 L350 200 M50 260 L350 260" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="2"/>
            <path d="M90 50 L50 280 M170 50 L130 280 M250 50 L210 280 M330 50 L290 280" stroke="rgba(59, 130, 246, 0.08)" strokeWidth="2"/>
          </g>

          {/* مسیر نقطه‌چین با درخشش نوری */}
          <path d="M120 220 Q200 240 220 170 T300 110" stroke="rgba(59, 130, 246, 0.4)" strokeWidth="4" strokeDasharray="8 8" style={{ filter: 'drop-shadow(0 0 6px rgba(59, 130, 246, 0.5))' }}/>
          
          {/* گره‌های لوکیشن مسیر */}
          <circle cx="120" cy="220" r="6" fill="#3b82f6" style={{ filter: 'drop-shadow(0 0 4px #3b82f6)' }}/>
          <circle cx="198" cy="216" r="6" fill="#3b82f6" style={{ filter: 'drop-shadow(0 0 4px #3b82f6)' }}/>
          <circle cx="232" cy="155" r="6" fill="#3b82f6" style={{ filter: 'drop-shadow(0 0 4px #3b82f6)' }}/>

          {/* پین مارکر لوکیشن بزرگ */}
          <g transform="translate(275, 45)" opacity="0.85" style={{ filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.5))' }}>
            <path d="M22 0 C9.8 0 0 9.8 0 22 C0 38.5 22 60 22 60 C22 60 44 38.5 44 22 C44 9.8 34.2 0 22 0 Z" fill="url(#pin-grad)" stroke="#3b82f6" strokeWidth="2.5" strokeOpacity="0.4"/>
            <circle cx="22" cy="22" r="9" fill="#080c18"/>
          </g>

          <defs>
            <linearGradient id="pin-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6"/>
              <stop offset="100%" stopColor="#1d4ed8"/>
            </linearGradient>
          </defs>
        </svg>
      </div>


      {/* خطوط موج‌دار بنفش پس‌زمینه */}
      <div className="login-bg-waves">
        <svg viewBox="0 0 1000 1000" fill="none" xmlns="http://www.w3.org/2000/svg">
          {Array.from({ length: 26 }).map((_, i) => {
            const gap = i * 10;
            return (
              <path
                key={i}
                d={`M${720 + gap * 1.6},-50 C${590 + gap * 1.3},110 ${540 + gap * 1.1},250 ${920 + gap * 1.8},420`}
                stroke="rgba(139, 92, 246, 0.12)"
                strokeWidth="1.1"
              />
            );
          })}
        </svg>
      </div>

      {/* دکمه‌های کنترلی هدر */}
      <div className="login-header-controls" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {toggleFullscreen && (
          <button
            onClick={toggleFullscreen}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              background: isFullscreen ? 'rgba(255, 255, 255, 0.05)' : 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
              border: isFullscreen ? '1.5px solid var(--border-color)' : 'none',
              borderRadius: '20px',
              padding: '5px 12px',
              cursor: 'pointer',
              color: '#fff',
              fontSize: '11px',
              fontWeight: '600',
              whiteSpace: 'nowrap',
              boxShadow: isFullscreen ? 'none' : '0 2px 8px var(--primary-glow)',
              transition: 'all 0.2s ease',
              height: '32px'
            }}
            title={isFullscreen ? 'خروج از تمام‌صفحه' : 'نمایش تمام‌صفحه'}
          >
            {isFullscreen ? (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="4 14 10 14 10 20" />
                <polyline points="20 10 14 10 14 4" />
                <line x1="10" y1="14" x2="3" y2="21" />
                <line x1="21" y1="3" x2="14" y2="10" />
              </svg>
            ) : (
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 3 21 3 21 9" />
                <polyline points="9 21 3 21 3 15" />
                <line x1="21" y1="3" x2="14" y2="10" />
                <line x1="3" y1="21" x2="10" y2="14" />
              </svg>
            )}
            {isFullscreen ? 'پنجره' : 'تمام‌صفحه'}
          </button>
        )}

        <button 
          onClick={toggleTheme}
          className="login-control-btn"
          title="تغییر پوسته"
          aria-label="تغییر پوسته"
        >
          {theme === 'light' ? (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5"></circle>
              <line x1="12" y1="1" x2="12" y2="3"></line>
              <line x1="12" y1="21" x2="12" y2="23"></line>
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line>
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line>
              <line x1="1" y1="12" x2="3" y2="12"></line>
              <line x1="21" y1="12" x2="23" y2="12"></line>
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line>
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>
            </svg>
          )}
        </button>

        <button 
          onClick={() => setShowServerConfig(!showServerConfig)} 
          className="login-control-btn"
          title="تنظیمات سرور"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3"></circle>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
          </svg>
        </button>
      </div>

      {/* بخش لوگو و عنوان برنامه */}
      <div className="login-logo-section">
        <div className="login-logo-box">
          <img src="/assets/sinalogo.png" alt="سینا" className="login-logo-img-tag" />
        </div>
        <h1 className="login-app-title">سامانه فروش <span style={{ color: '#3b82f6' }}>سینا</span></h1>
        <p className="login-app-subtitle">نسخه ویزیتورها و ثبت سفارش تحت وب (PWA)</p>
      </div>


      {/* بخش بدنه کارت شیشه‌ای */}
      {showServerConfig ? (
        <div className="login-server-card fade-in">
          <h3 className="login-server-title">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: 'middle' }}>
              <rect x="2" y="2" width="20" height="8" rx="2" ry="2"></rect>
              <rect x="2" y="14" width="20" height="8" rx="2" ry="2"></rect>
              <line x1="6" y1="6" x2="6.01" y2="6"></line>
              <line x1="6" y1="18" x2="6.01" y2="18"></line>
            </svg>
            تنظیمات اتصال به سرور
          </h3>
          <div className="login-input-group">
            <label className="login-input-label">آدرس وب‌سرویس API</label>
            <div className="login-input-wrapper">
              <input 
                type="text" 
                className="login-input-field ltr-input" 
                value={serverUrl} 
                onChange={(e) => setServerUrl(e.target.value)} 
                placeholder="http://example.com/api/"
              />
            </div>
          </div>
          <div className="login-server-actions">
            <button onClick={handleSaveServer} className="login-btn-server-save">
              ذخیره تنظیمات
            </button>
            <button onClick={() => setShowServerConfig(false)} className="login-btn-server-cancel">
              انصراف
            </button>
          </div>
        </div>
      ) : (
        <div className="login-card fade-in">
          <form onSubmit={handleLogin}>
            {errorMsg && (
              <div className="badge badge-danger fade-in" style={{ width: '100%', padding: '10px 14px', borderRadius: '12px', marginBottom: '20px', display: 'block', textAlign: 'center', fontSize: '13px', border: '1px solid rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.1)' }}>
                {errorMsg}
              </div>
            )}

            {/* ورودی کد کاربری با آیکون در لیبل و ساختار باکس جدید فولد شده */}
            <div className="login-input-group">
              <label className="login-input-label" htmlFor="userCode" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '6px' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                  <circle cx="12" cy="7" r="4"></circle>
                </svg>
                کد کاربری (ویزیتور)
              </label>
              <div className="login-input-wrapper-flex">
                <span className="login-input-icon-box">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                </span>
                <input
                  id="userCode"
                  type="number"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  className="login-input-field-flex"
                  placeholder="7047"
                  value={userCode}
                  onChange={(e) => setUserCode(e.target.value)}
                  disabled={loading}
                  autoComplete="username"
                />
              </div>
            </div>

            {/* ورودی رمز عبور با ساختار جدید فولد شده */}
            <div className="login-input-group" style={{ marginBottom: '16px' }}>
              <label className="login-input-label" htmlFor="password" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-start', gap: '6px' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                </svg>
                رمز عبور
              </label>
              <div className="login-input-wrapper-flex">
                <button
                  type="button"
                  className="login-input-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  tabIndex="-1"
                >
                  {showPassword ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                      <circle cx="12" cy="12" r="3"></circle>
                    </svg>
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                      <line x1="1" y1="1" x2="23" y2="23"></line>
                    </svg>
                  )}
                </button>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  className="login-input-field-flex"
                  placeholder="رمز عبور خود را وارد کنید"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  autoComplete="current-password"
                />
              </div>
            </div>

            {/* گزینه‌های مرا به خاطر بسپار */}
            <div className="login-options-row">
              <label className="login-checkbox-label">
                <input 
                  type="checkbox" 
                  checked={rememberMe} 
                  onChange={(e) => setRememberMe(e.target.checked)} 
                />
                <span className="login-custom-checkbox">
                  <svg viewBox="0 0 24 24">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </span>
                مرا به خاطر بسپار
              </label>
            </div>

            {/* دکمه ورود به برنامه با فلش چپ‌سو */}
            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <span>در حال ورود به برنامه...</span>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                    <line x1="19" y1="12" x2="5" y2="12"></line>
                    <polyline points="12 19 5 12 12 5"></polyline>
                  </svg>
                  ورود به برنامه
                </>
              )}
            </button>
          </form>

          {/* خط جدا کننده */}
          <div className="login-divider-container">
            <div className="login-divider-line"></div>
            <span className="login-divider-text">یا</span>
            <div className="login-divider-line"></div>
          </div>

          {/* دکمه اثر انگشت و تشخیص چهره با آیکون سپر امنیتی */}
          <button 
            type="button" 
            className="login-alt-btn"
            onClick={() => alert('ورود بیومتریک در این مرورگر فعال نیست.')}
          >
            <svg 
              xmlns="http://www.w3.org/2000/svg" 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="#3b82f6" 
              strokeWidth="2.2" 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              style={{ marginRight: '8px' }}
            >
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            ورود با اثر انگشت / تشخیص چهره
          </button>
        </div>
      )}

      {/* بخش پشتیبانی در فوتر با آیکون هدفون */}
      <div className="login-footer-section">
        <a 
          href="#support" 
          onClick={(e) => { e.preventDefault(); alert('تلفن پشتیبانی: ۰۲۱-۱۲۳۴۵۶'); }} 
          style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#3b82f6', textDecoration: 'none', fontSize: '13px', fontWeight: '500', marginBottom: '8px' }}
        >
          در صورت مشکل با پشتیبانی تماس بگیرید
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
            <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
          </svg>
        </a>
        <span className="login-footer-text">نسخه 1.0.0</span>
      </div>
    </div>
  );
};

export default Login;


