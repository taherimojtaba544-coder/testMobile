import React, { useState } from 'react';
import { db, setSetting } from '../db';
import { api } from '../api';
import moment from 'moment-jalaali';

const UpdateSystem = ({ user, onNavigate }) => {
  const [syncing, setSyncing] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [syncStatus, setSyncStatus] = useState({
    groups: { label: 'دریافت گروه مشتریان', status: 'idle', message: '' },
    customers: { label: 'دریافت لیست مشتریان', status: 'idle', message: '' },
    routes: { label: 'دریافت مشتریان مسیر امروز', status: 'idle', message: '' },
    products: { label: 'دریافت لیست کالاها', status: 'idle', message: '' },
    stores: { label: 'دریافت لیست انبارها', status: 'idle', message: '' },
    paymentMethods: { label: 'دریافت نحوه تسویه حساب', status: 'idle', message: '' },
    categories: { label: 'دریافت گروه‌های کالایی', status: 'idle', message: '' }
  });

  const updateStatus = (key, status, message = '') => {
    setSyncStatus(prev => ({
      ...prev,
      [key]: { ...prev[key], status, message }
    }));
  };

  const handleStartUpdate = async () => {
    if (!user) return;
    setSyncing(true);
    setCompleted(false);

    // ریست کردن وضعیت‌ها به حالت لودینگ
    const keys = Object.keys(syncStatus);
    keys.forEach(key => {
      updateStatus(key, 'loading');
    });

    const dbName = user.dbName;
    const userCode = user.code;
    const curDate = moment().format('jYYYY/jMM/jDD');

    // ۱. همگام‌سازی گروه مشتریان
    try {
      const data = await api.getCustomerGroups(dbName);
      await db.customerGroups.clear();
      const mapped = data.map(item => ({ code: item.codeTabaghe, name: item.nameTabaghe }));
      await db.customerGroups.bulkPut(mapped);
      updateStatus('groups', 'success', 'انجام شد');
    } catch (err) {
      updateStatus('groups', 'error', 'خطا در دریافت اطلاعات');
      console.error(err);
    }

    // ۲. همگام‌سازی لیست مشتریان
    try {
      const data = await api.getCustomers(dbName, userCode);
      await db.customers.clear();
      const mapped = data.map(item => ({
        codeTafzil: item.codeTafzil.toString(),
        title: item.title,
        address: item.address || '',
        tel: item.tel || '',
        codeTabaghe: item.codeTabaghe || 0,
        nameTabaghe: item.nameTabaghe || '',
        VisitorCode: userCode.toString()
      }));
      await db.customers.bulkPut(mapped);
      updateStatus('customers', 'success', 'انجام شد');
    } catch (err) {
      updateStatus('customers', 'error', 'خطا در دریافت اطلاعات');
      console.error(err);
    }

    // ۳. همگام‌سازی مسیر امروز
    try {
      const data = await api.getRoutes(dbName, userCode, curDate);
      await db.routes.clear();
      const mapped = data.map(item => ({
        codeTafzil: item.codeTafzil.toString(),
        title: item.title,
        address: item.address || '',
        tel: item.tel || '',
        codeTabaghe: item.codeTabaghe || 0,
        nameTabaghe: item.nameTabaghe || ''
      }));
      await db.routes.bulkPut(mapped);
      updateStatus('routes', 'success', 'انجام شد');
    } catch (err) {
      updateStatus('routes', 'error', 'خطا در دریافت اطلاعات');
      console.error(err);
    }

    // ۴. همگام‌سازی کالاها
    try {
      const data = await api.getProducts(dbName);
      await db.products.clear();
      const mapped = data.map(item => ({
        ...item,
        Id: item.Id !== undefined ? item.Id : item.id
      }));
      await db.products.bulkPut(mapped);
      updateStatus('products', 'success', 'انجام شد');
    } catch (err) {
      updateStatus('products', 'error', 'خطا در دریافت اطلاعات');
      console.error(err);
    }

    // ۵. همگام‌سازی انبارها
    try {
      const data = await api.getStores(dbName);
      await setSetting('stores_list', data);
      updateStatus('stores', 'success', 'انجام شد');
    } catch (err) {
      updateStatus('stores', 'error', 'خطا در دریافت اطلاعات');
      console.error(err);
    }

    // ۶. همگام‌سازی نحوه تسویه حساب
    try {
      const data = await api.getPaymentMethods(dbName);
      await db.paymentMethods.clear();
      const mapped = data.map(item => ({ code: item.codeNahveT, title: item.nameNahveT }));
      await db.paymentMethods.bulkPut(mapped);
      updateStatus('paymentMethods', 'success', 'انجام شد');
    } catch (err) {
      updateStatus('paymentMethods', 'error', 'خطا در دریافت اطلاعات');
      console.error(err);
    }

    // ۷. همگام‌سازی گروه‌های کالایی
    try {
      const data = await api.getCategories(dbName);
      await db.categories.clear();
      const mapped = data.map(item => ({ code: item.code_category, title: item.name_category }));
      await db.categories.bulkPut(mapped);
      updateStatus('categories', 'success', 'انجام شد');
    } catch (err) {
      updateStatus('categories', 'error', 'خطا در دریافت اطلاعات');
      console.error(err);
    }

    setSyncing(false);
    setCompleted(true);
  };

  const handleResetDatabase = async () => {
    if (!window.confirm('⚠️ آیا مطمئنید؟\nبا تایید این عملیات، سفارشات ارسال‌نشده محلی و اطلاعات مکان‌یابی دستگاه شما به طور کامل ریست خواهند شد.')) {
      return;
    }

    try {
      await db.orders.clear();
      await db.locations.clear();
      alert('تنظیم مجدد اطلاعات و سفارشات با موفقیت انجام شد.');
    } catch (err) {
      console.error(err);
      alert('خطا در تنظیم مجدد برنامه.');
    }
  };

  const renderStatusIcon = (status) => {
    switch (status) {
      case 'loading':
        return <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite', fontSize: '15px' }}>🔄</span>;
      case 'success':
        return <span style={{ color: '#10b981', fontSize: '15px' }}>✅</span>;
      case 'error':
        return <span style={{ color: '#ef4444', fontSize: '15px' }}>❌</span>;
      default:
        return <span style={{ color: 'var(--text-muted)', fontSize: '15px' }}>⏳</span>;
    }
  };

  const isAllSuccess = Object.values(syncStatus).every(item => item.status === 'success');

  return (
    <div className="fade-in" style={{ height: '100%', overflowY: 'auto', paddingBottom: '20px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
      
      {/* پیام موفقیت نهایی در صورت اتمام بروزرسانی */}
      {completed && isAllSuccess && (
        <div className="card fade-in" style={{
          background: 'linear-gradient(135deg, #10b981, #059669)',
          color: 'white',
          border: 'none',
          padding: '16px',
          borderRadius: 'var(--radius-md)',
          textAlign: 'center',
          boxShadow: '0 4px 15px rgba(16, 185, 129, 0.3)'
        }}>
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>🎉</div>
          <h3 style={{ fontSize: '15px', fontWeight: '700', margin: '0 0 4px 0' }}>بروزرسانی با موفقیت انجام شد</h3>
          <span style={{ fontSize: '11px', opacity: 0.9 }}>تمامی اطلاعات برنامه با آخرین نسخه سرور همگام است.</span>
        </div>
      )}

      {/* چک‌لیست مراحل بروزرسانی */}
      <div className="card" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <h3 style={{ fontSize: '13px', fontWeight: '600', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>📋</span> وضعیت دانلود اطلاعات سیستم
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {Object.entries(syncStatus).map(([key, item]) => (
            <div 
              key={key} 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                padding: '10px 12px', 
                backgroundColor: 'var(--bg-primary)', 
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--border-color)',
                fontSize: '12px'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>
                  {key === 'groups' && '👥'}
                  {key === 'customers' && '👤'}
                  {key === 'routes' && '🗺️'}
                  {key === 'products' && '📦'}
                  {key === 'stores' && '🏢'}
                  {key === 'paymentMethods' && '💳'}
                  {key === 'categories' && '📁'}
                </span>
                <span style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{item.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                {item.message && <span style={{ fontSize: '10.5px', color: item.status === 'success' ? '#10b981' : item.status === 'error' ? '#ef4444' : 'var(--text-secondary)' }}>{item.message}</span>}
                {renderStatusIcon(item.status)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* دکمه‌های کنترل */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <button 
          onClick={handleStartUpdate} 
          disabled={syncing}
          className="btn btn-primary"
          style={{ 
            width: '100%', 
            padding: '14px', 
            fontSize: '13px', 
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxShadow: 'var(--shadow-md)'
          }}
        >
          <span>🔄</span>
          <span>{syncing ? 'در حال دریافت اطلاعات...' : 'بروزرسانی اطلاعات برنامه'}</span>
        </button>

        <button 
          onClick={handleResetDatabase} 
          disabled={syncing}
          className="btn btn-outline"
          style={{ 
            width: '100%', 
            color: 'var(--danger)', 
            borderColor: 'rgba(239, 68, 68, 0.3)',
            padding: '10px',
            fontSize: '12px',
            fontWeight: '600',
            marginTop: '8px'
          }}
        >
          Reset Application
        </button>
      </div>

      {/* انیمیشن چرخش آیکون لودینگ به صورت CSS */}
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default UpdateSystem;
