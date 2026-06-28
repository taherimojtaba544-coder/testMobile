import React, { useState, useEffect, useRef } from 'react';

import { useLiveQuery } from 'dexie-react-hooks';
import { db, getSetting, setSetting } from '../db';
import { api } from '../api';
import { syncService } from '../sync';

const userAvatar = '/assets/user.png';
const changeDbIcon = '/assets/changeDb.png';

const Dashboard = ({ user, onNavigate }) => {
  const [menus, setMenus] = useState(() => {
    try {
      const cached = localStorage.getItem('cached_menus');
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  });
  const [loadingMenus, setLoadingMenus] = useState(menus.length === 0);
  const [syncing, setSyncing] = useState(false);
  const [syncLogs, setSyncLogs] = useState([]);

  // مدیریت صفحه‌بندی منوها (کاروسل ۸تایی مشابه PWA)
  const [currentPage, setCurrentPage] = useState(0);
  const [touchDelta, setTouchDelta] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const swipeContainerRef = useRef(null);

  const currentPageRef = useRef(currentPage);
  currentPageRef.current = currentPage;
  
  const pageCountRef = useRef(0);


  // خواندن تعداد سفارشات آفلاین برای نشانگر بالای منو
  const stats = useLiveQuery(async () => {
    const allOrders = await db.orders.toArray();
    const offlineOrders = allOrders.filter(o => !o.ShomareInServer || o.ShomareInServer === 0);
    const offlineUniqueOrders = new Set(offlineOrders.map(o => o.Shomare));
    return {
      offlineCount: offlineUniqueOrders.size
    };
  }, [], { offlineCount: 0 });

  // بارگیری منوها به صورت آنلاین/آفلاین در پس‌زمینه
  useEffect(() => {
    const loadMenus = async () => {
      if (!user) return;

      try {
        // تلاش برای دریافت از سرور در صورت آنلاین بودن
        if (navigator.onLine) {
          const res = await api.getMenus(user.dbName, user.code);
          const menuList = res?.value || res;
          if (menuList && Array.isArray(menuList)) {
            setMenus(menuList);
            localStorage.setItem('cached_menus', JSON.stringify(menuList));
            await setSetting('cached_menus', menuList);
          }
        }
      } catch (err) {
        console.warn('Failed to fetch menus from API:', err);
      } finally {
        setLoadingMenus(false);
      }
    };

    loadMenus();
  }, [user]);

  // ریست صفحه به اول در صورت لود منوهای جدید
  useEffect(() => {
    setCurrentPage(0);
  }, [menus]);

  // تکه کردن لیست منوها به دسته‌های ۸ تایی
  const chunkSize = 8;
  const chunkArray = (array, size) => {
    if (!array || array.length === 0) return [];
    const chunkedArray = [];
    for (let i = 0; i < array.length; i += size) {
      chunkedArray.push(array.slice(i, i + size));
    }
    return chunkedArray;
  };

  const menuPages = chunkArray(menus, chunkSize);
  const pageCount = menuPages.length;
  pageCountRef.current = pageCount;


  // پیاده‌سازی افکت شنود لمسی غیرفعال (non-passive) جهت جلوگیری از اسکرول افقی مرورگر
  useEffect(() => {
    const el = swipeContainerRef.current;
    if (!el) return;

    let startX = 0;
    let startY = 0;
    let dragging = false;

    const handleStart = (e) => {
      if (e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dragging = true;
      setIsDragging(true);
      setTouchDelta(0);
    };

    const handleMove = (e) => {
      if (!dragging) return;
      const currentX = e.touches[0].clientX;
      const currentY = e.touches[0].clientY;
      const deltaX = currentX - startX;
      const deltaY = currentY - startY;

      // در صورتی که کشیدن دست افقی باشد، مانع رفتار پیش‌فرض مرورگر (اسکرول چپ/راست) می‌شویم
      if (Math.abs(deltaX) > Math.abs(deltaY)) {
        if (e.cancelable) {
          e.preventDefault();
        }

        const currPage = currentPageRef.current;
        const pCount = pageCountRef.current;

      // مقاومت الاستیک RTL: صفحه اول در RTL به سمت راست است (کشیدن بیشتر به راست ممنوع)
        if (currPage === 0 && deltaX > 0) {
          // کشیدن به راست در صفحه اول - مقاومت کند
          setTouchDelta(deltaX * 0.25);
        } else if (currPage === pCount - 1 && deltaX < 0) {
          // کشیدن به چپ در آخرین صفحه - مقاومت کند
          setTouchDelta(deltaX * 0.25);
        } else {
          setTouchDelta(deltaX);
        }
      }
    };

    const handleEnd = (e) => {
      if (!dragging) return;
      dragging = false;
      setIsDragging(false);

      const minSwipeDistance = 60;
      const finalDeltaX = e.changedTouches[0].clientX - startX;
      const finalDeltaY = e.changedTouches[0].clientY - startY;

      if (Math.abs(finalDeltaX) > Math.abs(finalDeltaY)) {
        const currPage = currentPageRef.current;
        const pCount = pageCountRef.current;

        // RTL سواپ: كشیدن به چپ = صفحه بعدی | كشیدن به راست = صفحه قبلی
        if (finalDeltaX < -minSwipeDistance && currPage < pCount - 1) {
          setCurrentPage(prev => prev + 1); // بعدی
        } else if (finalDeltaX > minSwipeDistance && currPage > 0) {
          setCurrentPage(prev => prev - 1); // قبلی
        }
      }

      setTouchDelta(0);
    };

    el.addEventListener('touchstart', handleStart, { passive: true });
    el.addEventListener('touchmove', handleMove, { passive: false });
    el.addEventListener('touchend', handleEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', handleStart);
      el.removeEventListener('touchmove', handleMove);
      el.removeEventListener('touchend', handleEnd);
    };
  }, [menus, loadingMenus]);


  // ثبت فرمت کاملاً فارسی تاریخ بدون حروف انگلیسی/فینگلیش
  const getPersianDateString = () => {
    try {
      const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
      return new Intl.DateTimeFormat('fa-IR', options).format(new Date());
    } catch (e) {
      return 'تاریخ نامشخص';
    }
  };

  // همگام‌سازی فوری سفارشات آفلاین
  const handleSyncOfflineOnly = async () => {
    setSyncing(true);
    setSyncLogs([]);
    const log = (step, status, message) => {
      setSyncLogs(prev => [...prev, { step, status, message }]);
    };

    try {
      await syncService.uploadOfflineOrders(user, log);
      await syncService.uploadOfflineNotOrderings(user, log);
      log('final', 'success', 'سفارشات آفلاین با موفقیت ارسال شدند.');
    } catch (error) {
      log('final', 'error', 'ارسال سفارشات ناموفق بود.');
    } finally {
      setSyncing(false);
    }
  };

  // کلیک روی گزینه‌های منو و نقشه‌یابی به صفحات وب‌اپلیکیشن PWA
  const handleMenuClick = (item) => {
    const navName = item.nav;
    switch (navName) {
      case 'Order':
        // ثبت سفارش جدید
        onNavigate('order-placement');
        break;
      case 'OrdersList':
        // لیست سفارشات محلی
        onNavigate('order-list');
        break;
      case 'UpdateSystem':
        // صفحه اختصاصی بروزرسانی اطلاعات مشابه برنامه موبایل
        onNavigate('update-system');
        break;
      case 'NewCustomer':
        // ثبت مشتری جدید
        sessionStorage.setItem('open_create_customer', 'true');
        onNavigate('customers');
        break;
      case 'MojodiKala':
        // گزارش موجودی کالاها
        sessionStorage.setItem('active_report_tab', 'inventory');
        onNavigate('reports');
        break;
      case 'BazaryabHeader':
        // گزارش فروش بازاریاب
        sessionStorage.setItem('active_report_tab', 'visitor-sales');
        onNavigate('reports');
        break;
      case 'VisitorPerformancce':
        // عملکرد ویزیتور
        sessionStorage.setItem('active_report_tab', 'performance');
        onNavigate('reports');
        break;
      case 'ViewMasir':
        // مشاهده نقشه و مسیر بازاریاب
        sessionStorage.setItem('active_report_tab', 'visitor-route');
        onNavigate('reports');
        break;
      case 'Factors':
        // فاکتورهای مشتری (لیست فاکتورهای صادر شده از سرور)
        sessionStorage.setItem('active_report_tab', 'customer-factors');
        onNavigate('reports');
        break;
      case 'ChequeBanafsh':
        // چک های تایید نشده (بنفش)
        sessionStorage.setItem('active_report_tab', 'unconfirmed-cheques');
        onNavigate('reports');
        break;
      case 'BargashtFroosh':
        // برگشت از فروش
        sessionStorage.setItem('active_report_tab', 'sales-returns');
        onNavigate('reports');
        break;
      case 'MandeHesab':
        // مانده حساب مشتریان
        sessionStorage.setItem('active_report_tab', 'customer-balance');
        sessionStorage.setItem('report_mode', 'mande');
        onNavigate('reports');
        break;
      case 'Invoice':
        // صورت حساب مشتریان
        sessionStorage.setItem('active_report_tab', 'customer-balance');
        sessionStorage.setItem('report_mode', 'invoice');
        onNavigate('reports');
        break;
      case 'KartexKala':
        // کارتکس کالا
        sessionStorage.setItem('active_report_tab', 'cardex');
        onNavigate('reports');
        break;
      case 'OrderServerReport':
        // گزارش سفارشات ثبت شده روی سرور
        sessionStorage.setItem('active_report_tab', 'order-reports');
        onNavigate('reports');
        break;
      case 'PanelSarparast':
        // تایید سرپرست
        sessionStorage.setItem('active_report_tab', 'supervisor-approval');
        onNavigate('reports');
        break;
      case 'PanelModirFroosh':
        // تایید مدیر فروش
        sessionStorage.setItem('active_report_tab', 'manager-approval');
        onNavigate('reports');
        break;
      case 'ElamieCheckBargashti':
        // اعلامیه چک برگشتی
        sessionStorage.setItem('active_report_tab', 'returned-cheques');
        onNavigate('reports');
        break;
      case 'PriceList':
        // لیست قیمت
        sessionStorage.setItem('active_report_tab', 'price-list');
        onNavigate('reports');
        break;
      default:
        alert(`بخش "${item.title}" به زودی در نسخه تحت وب PWA فعال خواهد شد.`);
        break;
    }
  };

  return (
    <div className="fade-in" style={{ paddingBottom: '10px', display: 'flex', flexDirection: 'column', height: '100%' }}>
      
      {/* نوار تاریخ و اطلاعات فشرده */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '2px 4px', 
        marginBottom: '10px', 
        fontSize: '11px', 
        color: 'var(--text-secondary)',
        borderBottom: '1.5px dashed var(--border-color)',
        paddingBottom: '6px'
      }}>
        <span>📅 {getPersianDateString()}</span>
        <span style={{ fontWeight: '600' }}>🔑 نسخه وب PWA</span>
      </div>

      {/* پیام سفارشات آفلاین منتظر ارسال */}
      {(stats?.offlineCount ?? 0) > 0 && (
        <div className="card fade-in" style={{
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
          color: 'var(--text-light)',
          border: 'none',
          padding: '8px 12px',
          borderRadius: 'var(--radius-md)',
          marginBottom: '10px',
          boxShadow: '0 4px 15px rgba(245, 158, 11, 0.3)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '12px', fontWeight: '700' }}>⚠️ تعداد {stats?.offlineCount ?? 0} سفارش آماده ارسال است.</span>
            <button 
              onClick={handleSyncOfflineOnly}
              disabled={syncing}
              className="btn"
              style={{
                backgroundColor: 'white',
                color: '#d97706',
                padding: '4px 10px',
                fontSize: '10.5px',
                borderRadius: 'var(--radius-sm)',
                fontWeight: 'bold'
              }}
            >
              {syncing ? '🔄 در حال ارسال...' : '📤 ارسال فوری'}
            </button>
          </div>
        </div>
      )}

      {/* لیست منوها بارگذاری شده از سرور - بدون دیو کارت دور آن */}
      {loadingMenus && menus.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
          🔄 در حال دریافت منوها از سرور...
        </div>
      ) : menus.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)' }}>
          ⚠️ منویی یافت نشد. لطفاً اتصال سرور را بررسی کنید.
        </div>
      ) : (
        <div 
          ref={swipeContainerRef}
          style={{ display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between', padding: '4px 2px', overflow: 'hidden', touchAction: 'pan-y' }}
        >
          {/* محفظه لغزنده منوها (Carousel Slider Track) */}
          <div dir="ltr" style={{ overflow: 'hidden', width: '100%', flex: 1, minHeight: 0 }}>
            <div 
              dir="ltr"
              style={{
                display: 'flex',
                height: '100%',
                width: `${pageCount * 100}%`,
                transform: `translateX(calc(-${(currentPage * 100) / pageCount}% + ${touchDelta}px))`,
                transition: isDragging ? 'none' : 'transform 0.32s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                touchAction: 'pan-y',
                willChange: 'transform'
              }}
            >
              {menuPages.map((page, pageIndex) => (
                <div 
                  key={pageIndex}
                  dir="rtl"
                  className="menu-grid" 
                  style={{
                    width: `${100 / pageCount}%`,
                    flexShrink: 0,
                    height: '100%'
                  }}
                >
                  {page.map((item) => {
                    const imageSrc = `/assets/${item.img}`;
                    return (
                      <div 
                        key={item.id} 
                        className="menu-card" 
                        onClick={() => handleMenuClick(item)}
                      >
                        <img 
                          src={imageSrc} 
                          alt={item.title} 
                          onError={(e) => { e.target.src = '/assets/sinalogo.png'; }}
                          style={{ objectFit: 'contain' }}
                        />
                        <div className="menu-card-title">{item.title}</div>
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* نقاط ناوبری پایین (Pagination Dots) */}
          {pageCount > 1 && (
            <div dir="ltr" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '12px', paddingBottom: '4px' }}>
              {Array.from({ length: pageCount }).map((_, index) => (
                <div 
                  key={index} 
                  onClick={() => setCurrentPage(index)}
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: index === currentPage ? 'var(--primary)' : 'var(--border-color)',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    transform: index === currentPage ? 'scale(1.2)' : 'scale(1)',
                    boxShadow: index === currentPage ? '0 0 4px var(--primary)' : 'none'
                  }}
                  title={`صفحه ${index + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* لاگ همگام‌سازی موقت در صورت فشرده شدن دکمه بالا */}
      {syncLogs.length > 0 && (
        <div className="card" style={{ padding: '12px', direction: 'ltr', textAlign: 'left', fontSize: '11px', backgroundColor: 'var(--bg-primary)' }}>
          {syncLogs.map((log, index) => (
            <div key={index} style={{ color: log.status === 'success' ? '#10b981' : log.status === 'error' ? '#ef4444' : 'var(--text-secondary)' }}>
              {log.status === 'success' ? '✅' : log.status === 'error' ? '❌' : '⏳'} {log.message}
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

export default Dashboard;
