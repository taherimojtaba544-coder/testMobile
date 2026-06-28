import React, { useState, useEffect, useCallback } from 'react';
import { getSetting, setSetting } from './db';
import Login from './screens/Login';
import Dashboard from './screens/Dashboard';
import Customers from './screens/Customers';
import OrderPlacement from './screens/OrderPlacement';
import OrderList from './screens/OrderList';
import NotOrdering from './screens/NotOrdering';
import Reports from './screens/Reports';
import Settings from './screens/Settings';
import UpdateSystem from './screens/UpdateSystem';
import LocationTracker from './components/LocationTracker';
import './App.css';

// اعمال تم رنگی و تیره/روشن ذخیره‌شده به صورت همزمان برای جلوگیری از چشمک زدن پوسته روشن
const activeTheme = localStorage.getItem('theme') || 'dark';
document.documentElement.setAttribute('data-theme', activeTheme);
const activeColorTheme = localStorage.getItem('color-theme') || 'blue';
document.documentElement.setAttribute('data-color-theme', activeColorTheme);

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [colorTheme, setColorTheme] = useState(() => localStorage.getItem('color-theme') || 'blue');
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('active_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);
  const [activeScreen, setActiveScreen] = useState('dashboard');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  // نگهداری مشتری انتخاب شده برای ثبت سفارش یا عدم سفارش
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [editingOrder, setEditingOrder] = useState(null);
  const [reportsTitle, setReportsTitle] = useState('📊 مانده حساب مشتریان');
  const [customBackHandler, setCustomBackHandler] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(!!document.fullscreenElement);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-color-theme', colorTheme);
    localStorage.setItem('color-theme', colorTheme);
  }, [colorTheme]);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
      if (req) req.call(el).catch(() => {});
    } else {
      const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
      if (exit) exit.call(document).catch(() => {});
    }
  }, []);

  // ورود خودکار به فول‌اسکرین بعد از اینکه کاربر لاگین کرد
  useEffect(() => {
    if (user && !document.fullscreenElement) {
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
      if (req) req.call(el).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
    };
  }, []);

  useEffect(() => {
    setCustomBackHandler(null);
  }, [activeScreen]);

  useEffect(() => {
    // همگام‌سازی نشست دیتابیس دکسی با لوکال‌استوریج در پس‌زمینه
    const checkActiveSession = async () => {
      try {
        const activeUser = await getSetting('active_user');
        if (activeUser) {
          setUser(activeUser);
          localStorage.setItem('active_user', JSON.stringify(activeUser));
        } else {
          const localUser = localStorage.getItem('active_user');
          if (localUser) {
            await setSetting('active_user', JSON.parse(localUser));
          }
        }
      } catch (err) {
        console.error('Session load error:', err);
      }
    };
    checkActiveSession();

    // پایش وضعیت شبکه
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleLoginSuccess = (userData) => {
    setUser(userData);
    localStorage.setItem('active_user', JSON.stringify(userData));
    setActiveScreen('dashboard');
  };

  const handleLogout = async () => {
    await setSetting('active_user', null);
    localStorage.removeItem('active_user');
    setUser(null);
    setSelectedCustomer(null);
  };

  const handleSelectCustomerAction = (customer, action) => {
    setSelectedCustomer(customer);
    setEditingOrder(null);
    if (action === 'order') {
      setActiveScreen('order-placement');
    } else if (action === 'no-order') {
      setActiveScreen('not-ordering');
    }
  };

  const renderActiveScreen = () => {
    switch (activeScreen) {
      case 'dashboard':
        return <Dashboard user={user} onNavigate={setActiveScreen} />;
      case 'customers':
        return (
          <Customers 
            user={user}
            onSelectCustomer={handleSelectCustomerAction} 
            onNavigate={setActiveScreen} 
          />
        );
      case 'order-placement':
        return (
          <OrderPlacement 
            preSelectedCustomer={selectedCustomer} 
            editingOrder={editingOrder}
            user={user} 
            onNavigate={(screen) => {
              setSelectedCustomer(null); // ریست مشتری بعد از ثبت یا خروج
              setEditingOrder(null); // ریست حالت ویرایش
              setActiveScreen(screen);
            }} 
          />
        );
      case 'order-list':
        return (
          <OrderList 
            user={user} 
            onNavigate={setActiveScreen} 
            onEditOrder={(order) => {
              setEditingOrder(order);
              setActiveScreen('order-placement');
            }}
          />
        );
      case 'not-ordering':
        return (
          <NotOrdering 
            customer={selectedCustomer} 
            user={user} 
            onNavigate={(screen) => {
              setSelectedCustomer(null);
              setActiveScreen(screen);
            }} 
          />
        );
      case 'reports':
        return (
          <Reports 
            user={user} 
            onNavigate={setActiveScreen} 
            onUpdateTitle={setReportsTitle} 
            setCustomBackHandler={setCustomBackHandler}
          />
        );
      case 'update-system':
        return <UpdateSystem user={user} onNavigate={setActiveScreen} />;
      case 'settings':
        return (
          <Settings 
            user={user} 
            onLogout={handleLogout} 
            onNavigate={setActiveScreen} 
            theme={theme}
            setTheme={setTheme}
            colorTheme={colorTheme}
            setColorTheme={setColorTheme}
          />
        );
      default:
        return <Dashboard user={user} onNavigate={setActiveScreen} />;
    }
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        fontFamily: 'Vazirmatn'
      }}>
        🔄 در حال بارگذاری اطلاعات...
      </div>
    );
  }

  // اگر کاربر وارد نشده باشد، صفحه لاگین رندر می‌شود
  if (!user) {
    return (
      <div className="app-container">
        <Login 
          onLoginSuccess={handleLoginSuccess} 
          toggleFullscreen={toggleFullscreen}
          isFullscreen={isFullscreen}
          theme={theme}
          setTheme={setTheme}
        />
      </div>
    );
  }

  // شل اصلی اپلیکیشن پس از ورود
  const userAvatar = '/assets/user.png';
  const changeDbIcon = '/assets/changeDb.png';

  return (
    <div className="app-container">
      
      {/* هدر اپلیکیشن - پویا و فشرده */}
      {activeScreen === 'dashboard' ? (
        <header className="app-header dashboard-header">
          {/* سمت راست: تصویر پروفایل و نام کاربر و سال مالی */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img 
              src={userAvatar} 
              alt="avatar" 
              style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: '#71717a', border: '1px solid var(--border-color)' }} 
            />
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.2' }}>
              <span style={{ fontSize: '11.5px', fontWeight: '600', color: 'var(--text-primary)' }}>
                {user?.userName || user?.nameFa}
              </span>
              <span style={{ fontSize: '9px', color: 'var(--text-secondary)' }}>
                کد: <span style={{ fontWeight: '600' }}>{user?.code}</span> | {user?.nameFa}
              </span>
            </div>
          </div>
          
          {/* سمت چپ: ردیابی، وضعیت شبکه و دکمه تنظیمات دیتابیس */}
          <div className="header-actions" style={{ gap: '8px' }}>
            <LocationTracker user={user} />
            
            <div className="sync-indicator" style={{ gap: '4px' }}>
              <span className={`sync-dot ${isOnline ? 'sync-dot-online' : 'sync-dot-offline'}`} title={isOnline ? 'آنلاین' : 'آفلاین'}></span>
            </div>

            {/* دکمه فول‌اسکرین - بزرگ و واضح */}
            <button
              onClick={toggleFullscreen}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                background: isFullscreen ? 'var(--bg-tertiary)' : 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
                border: isFullscreen ? '1.5px solid var(--border-color)' : 'none',
                borderRadius: '20px',
                padding: '5px 12px',
                cursor: 'pointer',
                color: isFullscreen ? 'var(--text-secondary)' : '#fff',
                fontSize: '11px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                boxShadow: isFullscreen ? 'none' : '0 2px 8px var(--primary-glow)',
                transition: 'all 0.2s ease'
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
            
            <button 
              onClick={() => setActiveScreen('settings')} 
              style={{ 
                background: 'none', 
                border: 'none', 
                padding: '4px', 
                cursor: 'pointer', 
                display: 'flex', 
                alignItems: 'center',
                transition: 'opacity 0.2s' 
              }}
              title="تنظیمات دیتابیس"
            >
              <img 
                src={changeDbIcon} 
                alt="db" 
                style={{ width: '22px', height: '22px', opacity: 0.8 }} 
              />
            </button>
          </div>
        </header>
      ) : (
        <header className="app-header">
          {/* دکمه بازگشت و عنوان صفحه */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button 
              onClick={() => {
                if (customBackHandler) {
                  customBackHandler();
                } else if (editingOrder) {
                  setEditingOrder(null);
                  setSelectedCustomer(null);
                  setActiveScreen('order-list');
                } else if (activeScreen === 'order-placement' && selectedCustomer) {
                  setSelectedCustomer(null);
                  setActiveScreen('customers');
                } else {
                  setSelectedCustomer(null);
                  setEditingOrder(null);
                  setActiveScreen('dashboard');
                }
              }} 
              style={{ 
                background: 'none', 
                border: 'none', 
                fontSize: '18px', 
                cursor: 'pointer', 
                padding: '4px 8px', 
                display: 'flex', 
                alignItems: 'center', 
                color: 'var(--primary)',
                fontWeight: 'bold'
              }}
              title={customBackHandler ? "بازگشت" : "بازگشت به داشبورد"}
            >
              ➡️
            </button>
            <span className="header-title">
              {activeScreen === 'customers' && '👥 مدیریت مشتریان'}
              {activeScreen === 'order-placement' && '🛒 ثبت سفارش جدید'}
              {activeScreen === 'order-list' && '📋 لیست سفارشات'}
              {activeScreen === 'reports' && reportsTitle}
              {activeScreen === 'update-system' && '🔄 بروزرسانی اطلاعات'}
              {activeScreen === 'settings' && '⚙️ تنظیمات سیستم'}
              {activeScreen === 'not-ordering' && '❌ ثبت عدم سفارش'}
            </span>
          </div>
          
          <div className="header-actions">
            <LocationTracker user={user} />
            <div className="sync-indicator">
              <span className={`sync-dot ${isOnline ? 'sync-dot-online' : 'sync-dot-offline'}`}></span>
              <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>
                {isOnline ? 'آنلاین' : 'آفلاین'}
              </span>
            </div>
            {/* دکمه فول‌اسکرین - بزرگ و واضح */}
            <button
              onClick={toggleFullscreen}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                background: isFullscreen ? 'var(--bg-tertiary)' : 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
                border: isFullscreen ? '1.5px solid var(--border-color)' : 'none',
                borderRadius: '20px',
                padding: '5px 12px',
                cursor: 'pointer',
                color: isFullscreen ? 'var(--text-secondary)' : '#fff',
                fontSize: '11px',
                fontWeight: '600',
                whiteSpace: 'nowrap',
                boxShadow: isFullscreen ? 'none' : '0 2px 8px var(--primary-glow)',
                transition: 'all 0.2s ease'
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
          </div>
        </header>
      )}

      {/* محتوای صفحات فعال */}
      <main className="app-content">
        {renderActiveScreen()}
      </main>

      {/* منوی ناوبری پایینی موبایلی */}
      <nav className="app-nav">
        <button 
          onClick={() => { setSelectedCustomer(null); setEditingOrder(null); setActiveScreen('dashboard'); }} 
          className={`nav-item ${activeScreen === 'dashboard' ? 'nav-item-active' : ''}`}
        >
          <span className="nav-icon">🏠</span>
          <span>داشبورد</span>
        </button>
        
        <button 
          onClick={() => { setSelectedCustomer(null); setEditingOrder(null); setActiveScreen('customers'); }} 
          className={`nav-item ${activeScreen === 'customers' || activeScreen === 'not-ordering' ? 'nav-item-active' : ''}`}
        >
          <span className="nav-icon" style={{ fontSize: '18px' }}>👥</span>
          <span>مشتریان</span>
        </button>

        <button 
          onClick={() => { setSelectedCustomer(null); setEditingOrder(null); setActiveScreen('order-placement'); }} 
          className={`nav-item ${activeScreen === 'order-placement' ? 'nav-item-active' : ''}`}
        >
          <span className="nav-icon">🛒</span>
          <span>ثبت سفارش جدید</span>
        </button>

        <button 
          onClick={() => { setSelectedCustomer(null); setEditingOrder(null); setActiveScreen('order-list'); }} 
          className={`nav-item ${activeScreen === 'order-list' ? 'nav-item-active' : ''}`}
        >
          <span className="nav-icon">📋</span>
          <span>سفارشات</span>
        </button>

        <button 
          onClick={() => { setSelectedCustomer(null); setEditingOrder(null); setActiveScreen('settings'); }} 
          className={`nav-item ${activeScreen === 'settings' ? 'nav-item-active' : ''}`}
        >
          <span className="nav-icon">⚙️</span>
          <span>تنظیمات</span>
        </button>
      </nav>
    </div>
  );
}

export default App;
