import React, { useState, useEffect } from 'react';
import { getSetting, setSetting, db } from '../db';
import ThemeToggle from '../components/ThemeToggle';

const Settings = ({ user, onLogout, onNavigate, theme, setTheme, colorTheme: propColorTheme, setColorTheme: propSetColorTheme }) => {
  const [serverUrl, setServerUrl] = useState('');

  const [localColorTheme, setLocalColorTheme] = useState(() => {
    return localStorage.getItem('color-theme') || 'blue';
  });

  const colorTheme = propColorTheme !== undefined ? propColorTheme : localColorTheme;
  const setColorTheme = propSetColorTheme !== undefined ? propSetColorTheme : setLocalColorTheme;

  const handleColorThemeChange = (newTheme) => {
    setColorTheme(newTheme);
    document.documentElement.setAttribute('data-color-theme', newTheme);
    localStorage.setItem('color-theme', newTheme);
  };

  useEffect(() => {
    const loadSettings = async () => {
      const url = await getSetting('urlServer', '');
      setServerUrl(url);
    };
    loadSettings();
  }, []);

  const handleSaveSettings = async () => {
    if (!serverUrl) return;
    let url = serverUrl.trim();
    if (!url.endsWith('/')) {
      url += '/';
    }
    await setSetting('urlServer', url);
    setServerUrl(url);
    alert('تنظیمات با موفقیت ذخیره شدند.');
  };

  return (
    <div className="fade-in" style={{ height: '100%', width: '100%', overflowY: 'auto', paddingBottom: '20px' }}>

      {/* اطلاعات کاربر */}
      <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: '800', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>
          👤 مشخصات کاربری ویزیتور
        </h3>
        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
          <div><strong>نام ویزیتور:</strong> {user?.nameFa || 'نامشخص'}</div>
          <div style={{ marginTop: '4px' }}><strong>کد ویزیتور:</strong> {user?.code}</div>
        </div>
      </div>

      {/* تنظیمات وب‌سرویس */}
      <div className="card" style={{ padding: '16px' }}>
        <h3 style={{ fontSize: '14px', fontWeight: '800', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '12px' }}>
          🌐 آدرس اتصال به سرور
        </h3>
        
        <div className="input-group">
          <input 
            type="text" 
            className="input-field" 
            value={serverUrl} 
            onChange={(e) => setServerUrl(e.target.value)} 
            style={{ direction: 'ltr', textAlign: 'left' }}
            placeholder="http://example.com/api/"
          />
        </div>

        <button onClick={handleSaveSettings} className="btn btn-outline" style={{ width: '100%', marginTop: '6px' }}>
          💾 ذخیره نشانی سرور
        </button>
      </div>

      {/* بخش تم‌های بصری */}
      <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: '14px', fontWeight: '800' }}>🌓 تغییر پوسته برنامه</h3>
            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>انتخاب بین حالت تیره و روشن</span>
          </div>
          <ThemeToggle />
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
          <h3 style={{ fontSize: '14px', fontWeight: '800', marginBottom: '8px' }}>🎨 انتخاب تم رنگی</h3>
          <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginBottom: '12px' }}>تم مورد علاقه خود را بر روی برنامه اعمال کنید:</span>
          
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            <button 
              onClick={() => handleColorThemeChange('blue')}
              className="btn"
              style={{
                flex: 1,
                minWidth: '120px',
                padding: '10px 8px',
                fontSize: '12px',
                backgroundColor: colorTheme === 'blue' ? 'var(--primary)' : 'var(--bg-tertiary)',
                color: colorTheme === 'blue' ? '#ffffff' : 'var(--text-primary)',
                border: colorTheme === 'blue' ? 'none' : '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                fontWeight: '700'
              }}
            >
              🔵 تم آبی (پیش‌فرض)
            </button>
            
            <button 
              onClick={() => handleColorThemeChange('teal')}
              className="btn"
              style={{
                flex: 1,
                minWidth: '120px',
                padding: '10px 8px',
                fontSize: '12px',
                backgroundColor: colorTheme === 'teal' ? '#26bebf' : 'var(--bg-tertiary)',
                color: colorTheme === 'teal' ? '#ffffff' : 'var(--text-primary)',
                border: colorTheme === 'teal' ? 'none' : '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                fontWeight: '700'
              }}
            >
              🟢 تم سینا (زغال و فیروزه‌ای)
            </button>
            
            <button 
              onClick={() => handleColorThemeChange('green')}
              className="btn"
              style={{
                flex: 1,
                minWidth: '120px',
                padding: '10px 8px',
                fontSize: '12px',
                backgroundColor: colorTheme === 'green' ? '#059669' : 'var(--bg-tertiary)',
                color: colorTheme === 'green' ? '#ffffff' : 'var(--text-primary)',
                border: colorTheme === 'green' ? 'none' : '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                fontWeight: '700'
              }}
            >
              🟢 تم سبز زمردی
            </button>
          </div>
        </div>
      </div>



      {/* خروج از حساب کاربری */}
      <button 
        onClick={() => {
          if (window.confirm('آیا می‌خواهید از برنامه خارج شوید؟')) onLogout();
        }}
        className="btn btn-danger"
        style={{ width: '100%', padding: '12px', marginTop: '16px' }}
      >
        🚪 خروج از حساب کاربری
      </button>

    </div>
  );
};

export default Settings;
