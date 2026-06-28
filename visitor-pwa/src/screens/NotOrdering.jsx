import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { db } from '../db';
import moment from 'moment-jalaali';

const NotOrdering = ({ customer, user, onNavigate }) => {
  const [reasons, setReasons] = useState([
    { value: 1, label: 'موجودی کافی بود' },
    { value: 2, label: 'عدم حضور صاحب فروشگاه' },
    { value: 3, label: 'قیمت بالا / عدم تمایل به قیمت' },
    { value: 4, label: 'بسته بودن فروشگاه' },
    { value: 5, label: 'سایر علل' }
  ]);
  const [selectedReason, setSelectedReason] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // بارگیری دلایل عدم سفارش به صورت آنلاین (و جایگزینی در صورت اتصال موفق)
  useEffect(() => {
    const fetchReasons = async () => {
      try {
        const data = await api.getReasonsNotOrdering(user.dbName);
        if (data && Array.isArray(data)) {
          const list = data.map(item => ({
            value: item.id,
            label: item.title
          }));
          setReasons(list);
        }
      } catch (err) {
        console.warn('Could not fetch reasons from server, using local offline defaults.');
      }
    };
    fetchReasons();
  }, [user.dbName]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedReason) {
      alert('لطفاً علت عدم سفارش را انتخاب کنید.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    // ۱. دریافت موقعیت مکانی
    let lat = '';
    let lon = '';
    
    const submitData = async (latitude, longitude) => {
      const reasonLabel = reasons.find(r => r.value.toString() === selectedReason.toString())?.label || 'علت نامشخص';
      const timestamp = moment().format('jYYYY/jMM/jDD HH:mm:ss');
      
      try {
        // الف) تلاش برای ثبت آنلاین در سرور
        const res = await api.postNotOrdering(user.dbName, {
          customerCode: customer.codeTafzil,
          customerName: customer.title,
          reason: reasonLabel,
          lat: latitude,
          lon: longitude,
          karbar: user.code
        });

        if (res === -1000) {
          setErrorMsg(`برای مشتری ${customer.title} پیش از این در تاریخ امروز عدم سفارش ثبت شده است.`);
          setLoading(false);
          return;
        }

        // ذخیره لوکال با وضعیت ارسال شده
        await db.notOrdering.add({
          CodeTafzil: customer.codeTafzil,
          TitleTafzil: customer.title,
          DateInsert: timestamp,
          Lat: latitude,
          Lon: longitude,
          ReasonName: reasonLabel,
          isSent: true
        });

        setSuccess(true);
        setLoading(false);
      } catch (err) {
        // ب) خطای شبکه -> ثبت آفلاین در دیتابیس برای همگام‌سازی بعدی
        console.warn('Network error, saving not-ordering record offline:', err);
        
        await db.notOrdering.add({
          CodeTafzil: customer.codeTafzil,
          TitleTafzil: customer.title,
          DateInsert: timestamp,
          Lat: latitude,
          Lon: longitude,
          ReasonName: reasonLabel,
          isSent: false // نیاز به همگام‌سازی دارد
        });

        setSuccess(true);
        setErrorMsg('ارتباط با سرور برقرار نشد؛ اطلاعات عدم سفارش به صورت آفلاین ذخیره شد و بعداً همگام‌سازی می‌شود.');
        setLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          lat = position.coords.latitude.toString();
          lon = position.coords.longitude.toString();
          await submitData(lat, lon);
        },
        async () => {
          console.warn('GPS failed, submitting without coordinates');
          await submitData('', '');
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      await submitData('', '');
    }
  };

  return (
    <div className="fade-in" style={{ height: '100%', overflowY: 'auto', overflowX: 'hidden', width: '100%', padding: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
        <button onClick={() => onNavigate('customers')} className="btn btn-outline" style={{ padding: '8px 12px' }}>
          ↩️ بازگشت
        </button>
        <h2 style={{ fontSize: '18px', fontWeight: '800' }}>ثبت عدم سفارش مشتری</h2>
      </div>

      <div className="card" style={{ padding: '16px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-primary)', marginBottom: '12px' }}>
          🏢 {customer.title}
        </h3>

        {success ? (
          <div style={{ textAlign: 'center', padding: '24px' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>✅</div>
            <p style={{ fontSize: '14px', fontWeight: '700', color: 'var(--secondary)', marginBottom: '16px' }}>
              ثبت عدم سفارش با موفقیت انجام شد.
            </p>
            {errorMsg && (
              <p style={{ fontSize: '12px', color: 'var(--warning)', marginBottom: '16px', direction: 'rtl' }}>
                ⚠️ {errorMsg}
              </p>
            )}
            <button onClick={() => onNavigate('customers')} className="btn btn-primary" style={{ width: '100%' }}>
              بازگشت به لیست مشتریان
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            {errorMsg && (
              <div className="badge badge-danger" style={{ display: 'block', textAlign: 'center', marginBottom: '12px' }}>
                {errorMsg}
              </div>
            )}

            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              <strong>کد تفصیلی:</strong> <span style={{ direction: 'ltr', display: 'inline-block' }}>{customer.codeTafzil}</span>
            </div>

            <div className="input-group">
              <label className="input-label">علت عدم سفارش*</label>
              <select 
                className="input-field"
                value={selectedReason}
                onChange={(e) => setSelectedReason(e.target.value)}
                style={{ padding: '10px' }}
                disabled={loading}
              >
                <option value="">علت عدم سفارش را انتخاب کنید...</option>
                {reasons.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            <div className="input-group" style={{ marginBottom: '24px' }}>
              <label className="input-label">توضیحات و گزارش ویزیت</label>
              <textarea 
                className="input-field" 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)} 
                rows="3"
                placeholder="توضیحات اختیاری درباره ویزیت مشتری..."
                disabled={loading}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-danger"
              style={{ width: '100%', padding: '12px', fontSize: '14px' }}
              disabled={loading}
            >
              {loading ? '🔄 در حال ثبت اطلاعات...' : '❌ ثبت عدم سفارش مشتری'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default NotOrdering;
