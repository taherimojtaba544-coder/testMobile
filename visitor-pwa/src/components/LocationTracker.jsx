import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { db, getSetting } from '../db';
import moment from 'moment-jalaali';

const LocationTracker = ({ user }) => {
  const [gpsStatus, setGpsStatus] = useState('inactive'); // 'inactive', 'active', 'error', 'secure-error', 'permission-denied'
  const [coords, setCoords] = useState({ lat: null, lon: null });
  const watchIdRef = useRef(null);
  const wakeLockRef = useRef(null);
  const lastSentTimeRef = useRef(0);

  // ۱. تابع دریافت و فعال‌سازی Wake Lock جهت جلوگیری از خاموش شدن صفحه گوشی
  const requestWakeLock = async () => {
    if ('wakeLock' in navigator) {
      try {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
        console.log('Screen Wake Lock is active ✅');
      } catch (err) {
        console.warn(`Wake Lock failed: ${err.message}`);
      }
    }
  };

  // ۲. آزادسازی Wake Lock
  const releaseWakeLock = () => {
    if (wakeLockRef.current) {
      wakeLockRef.current.release().then(() => {
        wakeLockRef.current = null;
        console.log('Screen Wake Lock released 🔓');
      });
    }
  };

  // ۳. ارسال موقعیت جغرافیایی به سرور
  const sendLocationToServer = async (lat, lon) => {
    const now = Date.now();
    // جلوگیری از ارسال با فاصله زمانی کمتر از ۳۰ ثانیه برای بهینه‌سازی باتری و پهنای باند
    if (now - lastSentTimeRef.current < 30000) return;
    
    lastSentTimeRef.current = now;
    
    const timestamp = moment().format('jYYYY/jMM/jDD HH:mm:ss');
    const persianDate = moment().format('jYYYY/jMM/jDD');
    
    const locationData = {
      lat: lat.toString(),
      lon: lon.toString(),
      dateTime: timestamp,
      recordType: 'foreground-pwa',
      persianDate: persianDate,
      codeKarbar: user.code.toString()
    };

    try {
      const serverUrl = await getSetting('urlServer', '');
      if (!serverUrl) return; // do not send if server URL is not configured
      const url = `${serverUrl}Location/insertLocation?dbName=${user.dbName}`;
      
      console.log(`Sending location to server: ${lat}, ${lon}`);
      await axios.post(url, locationData);
      
      // ذخیره لوکال با تگ ارسال موفق
      await db.locations.add({
        Lat: lat,
        Lon: lon,
        DateInsert: timestamp,
        isSent: true
      });
    } catch (err) {
      console.warn('Failed to send location to server, caching locally offline:', err);
      // ذخیره آفلاین در صورت نبود اینترنت
      await db.locations.add({
        Lat: lat,
        Lon: lon,
        DateInsert: timestamp,
        isSent: false
      });
    }
  };

  useEffect(() => {
    if (!user) return;

    // ۱. بررسی امن بودن کانکشن (HTTPS/localhost) جهت دسترسی به جی‌پی‌اس در موبایل
    if (window.isSecureContext === false) {
      setGpsStatus('secure-error');
      console.warn('Geolocation requires a secure context (HTTPS or localhost).');
      return;
    }

    // ۲. شروع ردیابی موقعیت در صورت پشتیبانی
    if (navigator.geolocation) {
      setGpsStatus('active');
      requestWakeLock();

      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCoords({ lat: latitude, lon: longitude });
          sendLocationToServer(latitude, longitude);
          setGpsStatus('active');
        },
        (error) => {
          console.error('GPS Watch Position error:', error);
          if (error.code === error.PERMISSION_DENIED) {
            setGpsStatus('permission-denied');
          } else {
            setGpsStatus('error');
          }
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 15000
        }
      );
    } else {
      setGpsStatus('error');
      console.warn('Geolocation not supported in this browser.');
    }

    // بازخوانی Wake Lock در صورت فوکوس مجدد روی پنجره مرورگر
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && window.isSecureContext !== false) {
        requestWakeLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // تمیزکاری زمان خروج
    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      releaseWakeLock();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [user]);

  const getGpsStatusColor = () => {
    if (gpsStatus === 'active') return 'var(--secondary)';
    if (gpsStatus === 'inactive') return 'var(--text-muted)';
    return 'var(--danger)';
  };

  const getGpsStatusText = () => {
    switch (gpsStatus) {
      case 'active':
        return 'ردیابی فعال';
      case 'secure-error':
        return 'خطای امنیتی (نیاز به HTTPS)';
      case 'permission-denied':
        return 'عدم مجوز GPS (دسترسی را باز کنید)';
      case 'error':
        return 'خطای GPS (دسترسی/دستگاه را چک کنید)';
      default:
        return 'ردیابی خاموش';
    }
  };

  // نمایش وضعیت کوچک ردیابی جی‌پی‌اس در بالای هدر اپلیکیشن به صورت غیرمزاحم
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      fontSize: '11px',
      fontWeight: '600',
      color: getGpsStatusColor()
    }}>
      <span style={{
        width: '6px',
        height: '6px',
        borderRadius: '50%',
        backgroundColor: getGpsStatusColor(),
        boxShadow: gpsStatus === 'active' ? '0 0 6px var(--secondary)' : 'none',
        display: 'inline-block'
      }}></span>
      <span>
        {getGpsStatusText()}
      </span>
    </div>
  );
};

export default LocationTracker;
