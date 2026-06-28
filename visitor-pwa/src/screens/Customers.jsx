import React, { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { api } from '../api';
import moment from 'moment-jalaali';

const Customers = ({ user, onSelectCustomer, onNavigate }) => {
  const [activeTab, setActiveTab] = useState('route'); // 'route' or 'all'
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [visibleCount, setVisibleCount] = useState(50);
  const [syncFilter, setSyncFilter] = useState('all'); // 'all', 'unsent', 'sent'

  React.useEffect(() => {
    setVisibleCount(50);
  }, [searchQuery, activeTab, syncFilter]);

  // فیلدهای فرم مشتری جدید
  const [newTitle, setNewTitle] = useState('');
  const [newStoreName, setNewStoreName] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newTel, setNewTel] = useState('');
  const [newMobile, setNewMobile] = useState('');
  const [newCodeMelli, setNewCodeMelli] = useState('');
  const [newGroupCode, setNewGroupCode] = useState('');
  const [newNotes, setNewNotes] = useState('');
  const [lat, setLat] = useState('');
  const [lon, setLon] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingIds, setUploadingIds] = useState({}); // { [codeTafzil]: boolean }

  const handleUploadCustomer = async (customer) => {
    if (!user) {
      alert('کاربر لاگین شده نامشخص است.');
      return;
    }
    const code = customer.codeTafzil;
    setUploadingIds(prev => ({ ...prev, [code]: true }));
    try {
      // دریافت اطلاعات کامل مشتری از جدول اصلی دیتابیس محلی
      const fullCustomer = await db.customers.get(code.toString()) || customer;

      const customerToPost = {
        CodeTafzil: (fullCustomer.codeTafzil || '').toString(),
        Title: (fullCustomer.title || '').toString(),
        Address: (fullCustomer.address || '').toString(),
        Tel: (fullCustomer.tel || '').toString(),
        CodeTabaghe: (fullCustomer.codeTabaghe !== undefined && fullCustomer.codeTabaghe !== null) ? fullCustomer.codeTabaghe.toString() : '0',
        NameTabaghe: (fullCustomer.nameTabaghe || '').toString(),
        mobile: (fullCustomer.mobile || '').toString(),
        codeMelli: (fullCustomer.codeMelli || '').toString(),
        OnvanFrooshgah: (fullCustomer.OnvanFrooshgah || '').toString(),
        tozihat: (fullCustomer.tozihat || '').toString(),
        Lat: (fullCustomer.Lat !== undefined && fullCustomer.Lat !== null) ? fullCustomer.Lat.toString() : '',
        Lon: (fullCustomer.Lon !== undefined && fullCustomer.Lon !== null) ? fullCustomer.Lon.toString() : '',
        VisitorCode: (fullCustomer.VisitorCode || user.code || '').toString()
      };

      await api.postNewCustomer(user.dbName, customerToPost);

      // به‌روزرسانی لوکال
      await db.customers.update(code.toString(), { isNewOnDevice: false });
      
      const inRoute = await db.routes.get(code.toString());
      if (inRoute) {
        await db.routes.update(code.toString(), { isNewOnDevice: false });
      }

      alert(`مشتری "${customer.title}" با موفقیت به سرور ارسال و ثبت نهایی شد.`);
    } catch (err) {
      console.error('Error uploading customer:', err);
      alert('خطا در ارسال اطلاعات مشتری به سرور. لطفاً اتصال اینترنت خود را بررسی کنید.');
    } finally {
      setUploadingIds(prev => ({ ...prev, [code]: false }));
    }
  };

  React.useEffect(() => {
    const openCreate = sessionStorage.getItem('open_create_customer');
    if (openCreate === 'true') {
      setIsCreating(true);
      sessionStorage.removeItem('open_create_customer');
    }
    const activeTabParam = sessionStorage.getItem('active_customer_tab');
    if (activeTabParam) {
      setActiveTab(activeTabParam);
      sessionStorage.removeItem('active_customer_tab');
    }
  }, []);

  // بارگیری مشتریان و گروه‌ها به صورت زنده
  const customerGroups = useLiveQuery(() => db.customerGroups.toArray(), [], []);
  
  const customersList = useLiveQuery(async () => {
    let list = [];
    if (activeTab === 'route') {
      list = await db.routes.toArray();
    } else {
      list = await db.customers.toArray();
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (c) =>
          c.title?.toLowerCase().includes(q) ||
          c.codeTafzil?.toString().includes(q) ||
          c.address?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [activeTab, searchQuery], []);

  const filteredCustomers = React.useMemo(() => {
    if (!customersList) return [];
    return customersList.filter(c => {
      if (syncFilter === 'unsent') {
        return c.isNewOnDevice === true;
      }
      if (syncFilter === 'sent') {
        return c.isNewOnDevice !== true;
      }
      return true;
    });
  }, [customersList, syncFilter]);

  const counts = React.useMemo(() => {
    if (!customersList) return { all: 0, unsent: 0, sent: 0 };
    let unsent = 0;
    let sent = 0;
    customersList.forEach(c => {
      if (c.isNewOnDevice === true) {
        unsent++;
      } else {
        sent++;
      }
    });
    return {
      all: customersList.length,
      unsent,
      sent
    };
  }, [customersList]);

  const sentinelRef = React.useRef(null);

  React.useEffect(() => {
    if (!sentinelRef.current) return;
    
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisibleCount(prev => prev + 50);
      }
    }, { rootMargin: '200px' });
    
    const currentSentinel = sentinelRef.current;
    observer.observe(currentSentinel);
    
    return () => {
      observer.unobserve(currentSentinel);
    };
  }, [filteredCustomers?.length, visibleCount]);

  // ثبت لوکیشن فعلی در فرم مشتری جدید
  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      alert('مرورگر شما از قابلیت موقعیت‌یابی پشتیبانی نمی‌کند.');
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toString());
        setLon(position.coords.longitude.toString());
        setGpsLoading(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('دریافت موقعیت مکانی انجام نشد. لطفاً دسترسی به موقعیت‌یاب گوشی را فعال کنید.');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveCustomer = async (e) => {
    e.preventDefault();
    if (!newTitle || !newGroupCode || !newCodeMelli || !newCodeMelli.trim()) {
      setErrorMsg('وارد کردن نام حساب مشتری، گروه مشتری و کد/شناسه ملی الزامی است.');
      return;
    }

    setSaving(true);
    setErrorMsg('');

    try {
      // ایجاد یک کد تفصیلی موقت برای دستگاه بر اساس فرمول اختصاصی
      const formattedDate = moment().format('jYYYYjMMjDD');
      const currentTime = moment().format('HHmmss');
      const uniqueCode = `${currentTime}${formattedDate}${user ? user.code.toString() : ''}`;
      
      const selectedGroup = customerGroups.find(g => g.code.toString() === newGroupCode.toString());

      const newCustomerData = {
        codeTafzil: uniqueCode,
        title: newTitle,
        address: newAddress,
        tel: newTel,
        mobile: newMobile,
        codeMelli: newCodeMelli,
        OnvanFrooshgah: newStoreName,
        tozihat: newNotes,
        Lat: lat,
        Lon: lon,
        codeTabaghe: newGroupCode.toString(),
        nameTabaghe: selectedGroup ? selectedGroup.name : '',
        VisitorCode: user ? user.code.toString() : '',
        isNewOnDevice: true
      };
      // ذخیره در جدول مشتریان
      await db.customers.put(newCustomerData);
      
      // اگر تب فعلی مسیر بود، مشتری جدید را به مسیر امروز هم اضافه کن تا ویزیتور بتواند سریع انتخاب کند
      if (activeTab === 'route') {
        await db.routes.put({
          codeTafzil: uniqueCode,
          title: newTitle,
          address: newAddress,
          tel: newTel,
          mobile: newMobile,
          codeMelli: newCodeMelli,
          OnvanFrooshgah: newStoreName,
          tozihat: newNotes,
          Lat: lat,
          Lon: lon,
          codeTabaghe: newGroupCode.toString(),
          nameTabaghe: selectedGroup ? selectedGroup.name : '',
          isNewOnDevice: newCustomerData.isNewOnDevice
        });
      }

      // ریست فرم
      setNewTitle('');
      setNewStoreName('');
      setNewAddress('');
      setNewTel('');
      setNewMobile('');
      setNewCodeMelli('');
      setNewGroupCode('');
      setNewNotes('');
      setLat('');
      setLon('');
      setIsCreating(false);
      setErrorMsg('');

      alert(`مشتری "${newTitle}" به صورت محلی (آفلاین) ثبت شد. لطفاً برای ثبت نهایی در سرور، از دکمه ارسال در کارت مشتری استفاده کنید.`);
    } catch (err) {
      console.error('Error saving customer:', err);
      setErrorMsg('خطا در ذخیره‌سازی مشتری جدید.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column', width: '100%', overflowX: 'hidden' }}>
      
      {/* هدر صفحه و سوئیچ تب‌ها */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: '800' }}>
          {isCreating ? '👤 ثبت مشتری جدید' : '👥 مشتریان و مسیر ویزیت'}
        </h2>
        
        {!isCreating && (
          <button 
            onClick={() => setIsCreating(true)} 
            className="btn btn-primary"
            style={{ padding: '8px 14px', borderRadius: 'var(--radius-md)', fontSize: '12px' }}
          >
            ➕ مشتری جدید
          </button>
        )}
      </div>

      {isCreating ? (
        // فرم ساخت مشتری جدید
        <form onSubmit={handleSaveCustomer} className="card fade-in" style={{ padding: '16px', overflowY: 'auto' }}>
          {errorMsg && (
            <div className="badge badge-danger" style={{ display: 'block', textAlign: 'center', marginBottom: '12px' }}>
              {errorMsg}
            </div>
          )}

          <div className="responsive-grid-2">
            <div className="input-group">
              <label className="input-label">نام حساب مشتری (حقیقی/حقوقی)*</label>
              <input 
                type="text" 
                className="input-field" 
                value={newTitle} 
                onChange={(e) => setNewTitle(e.target.value)} 
                placeholder="مثال: فروشگاه برادران حسینی"
              />
            </div>

            <div className="input-group">
              <label className="input-label">عنوان فروشگاه</label>
              <input 
                type="text" 
                className="input-field" 
                value={newStoreName} 
                onChange={(e) => setNewStoreName(e.target.value)} 
                placeholder="مثال: سوپرمارکت ساحل"
              />
            </div>

            <div className="input-group">
              <label className="input-label">گروه مشتری*</label>
              <select 
                className="input-field"
                value={newGroupCode}
                onChange={(e) => setNewGroupCode(e.target.value)}
                style={{ padding: '10px' }}
              >
                <option value="">انتخاب گروه مشتری...</option>
                {customerGroups?.map(g => (
                  <option key={g.code} value={g.code}>{g.name}</option>
                ))}
              </select>
            </div>

            <div className="input-group">
              <label className="input-label">تلفن ثابت</label>
              <input 
                type="tel" 
                className="input-field" 
                value={newTel} 
                onChange={(e) => setNewTel(e.target.value)} 
                placeholder="مثال: 021XXXXXXXX"
              />
            </div>

            <div className="input-group">
              <label className="input-label">تلفن همراه</label>
              <input 
                type="tel" 
                className="input-field" 
                value={newMobile} 
                onChange={(e) => setNewMobile(e.target.value)} 
                placeholder="مثال: 09XXXXXXXXX"
              />
            </div>

            <div className="input-group">
              <label className="input-label">کد ملی / شناسه ملی*</label>
              <input 
                type="number" 
                className="input-field" 
                value={newCodeMelli} 
                onChange={(e) => setNewCodeMelli(e.target.value)} 
              />
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">آدرس دقیق فروشگاه</label>
            <textarea 
              className="input-field" 
              value={newAddress} 
              onChange={(e) => setNewAddress(e.target.value)} 
              rows="2"
              placeholder="آدرس کامل ویزیت را وارد کنید..."
            />
          </div>

          {/* فیلد ثبت موقعیت GPS */}
          <div className="card" style={{ padding: '12px', margin: '8px 0 18px 0', border: '1px dashed var(--border-color)', backgroundColor: 'var(--bg-primary)' }}>
            <span style={{ fontSize: '12px', fontWeight: '600', color: 'var(--text-secondary)' }}>📍 موقعیت فیزیکی مشتری</span>
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <input type="text" className="input-field" style={{ fontSize: '11px', padding: '6px' }} placeholder="عرض (Latitude)" value={lat} readOnly />
              <input type="text" className="input-field" style={{ fontSize: '11px', padding: '6px' }} placeholder="طول (Longitude)" value={lon} readOnly />
            </div>
            <button 
              type="button" 
              onClick={handleGetLocation} 
              className="btn btn-outline"
              disabled={gpsLoading}
              style={{ width: '100%', marginTop: '8px', padding: '8px', fontSize: '12px' }}
            >
              {gpsLoading ? '🔄 در حال دریافت مختصات GPS...' : '📍 ثبت موقعیت فعلی من روی نقشه'}
            </button>
          </div>

          <div className="input-group">
            <label className="input-label">توضیحات</label>
            <textarea 
              className="input-field" 
              value={newNotes} 
              onChange={(e) => setNewNotes(e.target.value)} 
              rows="2"
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>ذخیره مشتری</button>
            <button type="button" onClick={() => setIsCreating(false)} className="btn btn-outline" style={{ flex: 1 }}>انصراف</button>
          </div>
        </form>
      ) : (
        // لیست مشتریان
        <>
          {/* تب‌ها */}
          <div style={{ display: 'flex', borderBottom: '2px solid var(--border-color)', marginBottom: '12px' }}>
            <button
              onClick={() => setActiveTab('route')}
              style={{
                flex: 1,
                padding: '12px',
                background: 'none',
                border: 'none',
                color: activeTab === 'route' ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: activeTab === 'route' ? '700' : '500',
                borderBottom: activeTab === 'route' ? '2.5px solid var(--primary)' : 'none',
                cursor: 'pointer'
              }}
            >
              مسیر ویزیت امروز ({activeTab === 'route' ? customersList?.length || 0 : '...'})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              style={{
                flex: 1,
                padding: '12px',
                background: 'none',
                border: 'none',
                color: activeTab === 'all' ? 'var(--primary)' : 'var(--text-muted)',
                fontWeight: activeTab === 'all' ? '700' : '500',
                borderBottom: activeTab === 'all' ? '2.5px solid var(--primary)' : 'none',
                cursor: 'pointer'
              }}
            >
              همه مشتریان ({activeTab === 'all' ? customersList?.length || 0 : '...'})
            </button>
          </div>

          {/* سرچ آفلاین مشتریان */}
          <div className="list-search-container" style={{ marginBottom: '8px' }}>
            <div className="search-input-wrapper">
              <input
                type="text"
                className="input-field search-input"
                placeholder="جستجو بر اساس نام حساب، آدرس یا کد..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <span className="search-icon">🔍</span>
            </div>
          </div>

          {/* فیلتر وضعیت ارسال به سرور */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
            <button
              type="button"
              onClick={() => setSyncFilter('all')}
              className={`btn ${syncFilter === 'all' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1, padding: '8px', fontSize: '11px', borderRadius: '8px', fontWeight: syncFilter === 'all' ? '700' : '500' }}
            >
              همه ({counts.all})
            </button>
            <button
              type="button"
              onClick={() => setSyncFilter('unsent')}
              className={`btn ${syncFilter === 'unsent' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1, padding: '8px', fontSize: '11px', borderRadius: '8px', fontWeight: syncFilter === 'unsent' ? '700' : '500' }}
            >
              ارسال نشده ({counts.unsent})
            </button>
            <button
              type="button"
              onClick={() => setSyncFilter('sent')}
              className={`btn ${syncFilter === 'sent' ? 'btn-primary' : 'btn-outline'}`}
              style={{ flex: 1, padding: '8px', fontSize: '11px', borderRadius: '8px', fontWeight: syncFilter === 'sent' ? '700' : '500' }}
            >
              ارسال شده ({counts.sent})
            </button>
          </div>

          {/* لیست اسکرول‌شونده مشتریان */}
          <div className="responsive-grid-2" style={{ flex: 1, overflowY: 'auto', alignContent: 'start', padding: '2px' }}>
            {filteredCustomers?.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '13px' }}>
                مشتری یافت نشد. (لطفاً ابتدا همگام‌سازی کنید یا فیلتر را تغییر دهید)
              </div>
            ) : (
              <>
                {filteredCustomers?.slice(0, visibleCount).map((customer) => (
                  <div key={customer.codeTafzil} className="card" style={{ margin: 0, padding: '12px', position: 'relative' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                      <h4 style={{ fontSize: '14px', fontWeight: '700', color: 'var(--text-primary)' }}>{customer.title}</h4>
                      {customer.isNewOnDevice && (
                        <span className="badge badge-warning" style={{ fontSize: '10px' }}>دستگاه محلی (آفلاین)</span>
                      )}
                    </div>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '10px' }}>
                      <div>
                        <strong>کد حساب:</strong> <span style={{ direction: 'ltr', display: 'inline-block' }}>{customer.codeTafzil}</span>
                      </div>
                      {customer.nameTabaghe && (
                        <div>
                          <strong>گروه:</strong> {customer.nameTabaghe}
                        </div>
                      )}
                      {customer.tel && (
                        <div>
                          <strong>تلفن:</strong> <a href={`tel:${customer.tel}`} style={{ color: 'var(--primary)', textDecoration: 'none' }}>{customer.tel}</a>
                        </div>
                      )}
                      {customer.address && (
                        <div>
                          <strong>آدرس:</strong> {customer.address}
                        </div>
                      )}
                    </div>

                    {customer.isNewOnDevice && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); handleUploadCustomer(customer); }}
                        disabled={uploadingIds[customer.codeTafzil]}
                        className="btn"
                        style={{
                          width: '100%',
                          marginBottom: '10px',
                          padding: '8px',
                          fontSize: '11px',
                          fontWeight: '700',
                          backgroundColor: 'rgba(231, 177, 10, 0.08)',
                          border: '1.5px solid var(--warning)',
                          color: 'var(--warning)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px',
                          transition: 'all 0.2s'
                        }}
                      >
                        {uploadingIds[customer.codeTafzil] ? '🔄 در حال ارسال...' : '📤 ارسال به سرور'}
                      </button>
                    )}

                    {/* دکمه‌های اقدام سریع */}
                    <div style={{ display: 'flex', gap: '8px', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                      <button
                        onClick={() => onSelectCustomer(customer, 'order')}
                        className="btn btn-secondary"
                        style={{ flex: 1, padding: '8px 4px', fontSize: '11px', gap: '4px' }}
                      >
                        🛍️ ثبت سفارش
                      </button>
                      <button
                        onClick={() => onSelectCustomer(customer, 'no-order')}
                        className="btn btn-outline"
                        style={{ flex: 1, padding: '8px 4px', fontSize: '11px', gap: '4px' }}
                      >
                        ❌ عدم سفارش
                      </button>
                      <button
                        onClick={() => {
                          sessionStorage.setItem('active_report_tab', 'customer-balance');
                          sessionStorage.setItem('report_mode', 'invoice');
                          sessionStorage.setItem('came_from_customers', 'true');
                          sessionStorage.setItem('pre_selected_customer', JSON.stringify({
                            codeTafzil: customer.codeTafzil,
                            title: customer.title,
                            tel: customer.tel,
                            address: customer.address,
                            mande: customer.mande || 0,
                            vaz: customer.vaz || 'بی‌حساب'
                          }));
                          onNavigate('reports');
                        }}
                        className="btn btn-outline"
                        style={{ flex: 1, padding: '8px 4px', fontSize: '11px', gap: '4px' }}
                      >
                        📋 صورت‌حساب
                      </button>
                    </div>
                  </div>
                ))}
                {filteredCustomers?.length > visibleCount && (
                  <div 
                    ref={sentinelRef} 
                    style={{ 
                      gridColumn: '1 / -1', 
                      textAlign: 'center', 
                      padding: '16px', 
                      color: 'var(--text-secondary)', 
                      fontSize: '12px',
                      fontWeight: '500'
                    }}
                  >
                    🔄 در حال بارگذاری موارد بیشتر...
                  </div>
                )}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default Customers;
