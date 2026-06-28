import React, { useState, useEffect, useRef } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getSetting } from '../db';
import { api } from '../api';
import moment from 'moment-jalaali';

// حافظه موقت ماژول برای نگهداری لیست مشتریان بدون محدودیت حجم مرورگر (جلوگیری از QuotaExceededError)
let reportsCache = {
  cacheKey: '', // ترکیب dbName_userCode
  cachedMande: null,
  cachedInvoice: null
};

const monthList = [
  { label: 'فروردین', value: 1 },
  { label: 'اردیبهشت', value: 2 },
  { label: 'خرداد', value: 3 },
  { label: 'تیر', value: 4 },
  { label: 'مرداد', value: 5 },
  { label: 'شهریور', value: 6 },
  { label: 'مهر', value: 7 },
  { label: 'آبان', value: 8 },
  { label: 'آذر', value: 9 },
  { label: 'دی', value: 10 },
  { label: 'بهمن', value: 11 },
  { label: 'اسفند', value: 12 },
];

const parseJalaliDate = (dateStr) => {
  if (!dateStr) return { year: 1405, month: 1, day: 1 };
  const parts = dateStr.split('/');
  return {
    year: parseInt(parts[0]) || 1405,
    month: parseInt(parts[1]) || 1,
    day: parseInt(parts[2]) || 1
  };
};

const getDaysInMonth = (year, month) => {
  if (month < 7) return 31;
  if (month < 12) return 30;
  const isLeap = moment.jIsLeapYear(year);
  return isLeap ? 30 : 29;
};

const toEnglishDigits = (str) => {
  if (!str) return '';
  return str.toString()
            .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d))
            .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
};

const JalaliDatePicker = ({ label, value, onChange, align = 'right' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { year: currentYear, month: currentMonth, day: currentDay } = parseJalaliDate(value);
  const [viewYear, setViewYear] = useState(currentYear);
  const [viewMonth, setViewMonth] = useState(currentMonth);

  useEffect(() => {
    const { year, month } = parseJalaliDate(value);
    setViewYear(year);
    setViewMonth(month);
  }, [value, isOpen]);

  const daysCount = getDaysInMonth(viewYear, viewMonth);
  
  const firstDayOfWeek = React.useMemo(() => {
    const startOfMonth = moment(`${viewYear}/${String(viewMonth).padStart(2, '0')}/01`, 'jYYYY/jMM/jDD');
    const dow = startOfMonth.day();
    return (dow + 1) % 7; // شنبه=0 تا جمعه=6
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 1) {
      setViewMonth(12);
      setViewYear(prev => prev - 1);
    } else {
      setViewMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 12) {
      setViewMonth(1);
      setViewYear(prev => prev + 1);
    } else {
      setViewMonth(prev => prev + 1);
    }
  };

  const handleSelectDay = (day) => {
    onChange(`${viewYear}/${String(viewMonth).padStart(2, '0')}/${String(day).padStart(2, '0')}`);
    setIsOpen(false);
  };

  const monthLabel = monthList.find(m => m.value === viewMonth)?.label || '';
  const blanks = Array.from({ length: firstDayOfWeek }, (_, i) => i);
  const days = Array.from({ length: daysCount }, (_, i) => i + 1);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, position: 'relative' }}>
      <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>{label}</label>
      
      <div 
        onClick={() => setIsOpen(true)}
        className="input-field"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          cursor: 'pointer',
          padding: '8px 12px',
          fontSize: '13px',
          height: '38px',
          backgroundColor: 'var(--bg-secondary)',
          border: '1.5px solid var(--border-color)',
          borderRadius: 'var(--radius-sm)'
        }}
      >
        <span style={{ fontFamily: 'monospace', fontSize: '13.5px', fontWeight: 'bold' }}>{value}</span>
        <span style={{ fontSize: '14px' }}>📅</span>
      </div>

      {isOpen && (
        <>
          <div 
            onClick={() => setIsOpen(false)}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'transparent',
              zIndex: 9999
            }}
          />
          
          <div 
            className="card"
            style={{
              position: 'absolute',
              top: '44px',
              right: align === 'right' ? 0 : 'auto',
              left: align === 'left' ? 0 : 'auto',
              width: '280px',
              zIndex: 10000,
              padding: '12px',
              margin: 0,
              backgroundColor: 'var(--bg-secondary)',
              border: '1.5px solid var(--primary)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              animation: 'fadeIn 0.15s ease-out'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <button 
                type="button" 
                onClick={handlePrevMonth}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: '14px',
                  cursor: 'pointer',
                  padding: '4px 8px'
                }}
              >
                ◀
              </button>
              <span style={{ fontSize: '13px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                {monthLabel} {viewYear}
              </span>
              <button 
                type="button" 
                onClick={handleNextMonth}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--primary)',
                  fontSize: '14px',
                  cursor: 'pointer',
                  padding: '4px 8px'
                }}
              >
                ▶
              </button>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              textAlign: 'center',
              fontSize: '10px',
              fontWeight: 'bold',
              color: 'var(--text-muted)',
              marginBottom: '6px'
            }}>
              <span>ش</span>
              <span>ی</span>
              <span>د</span>
              <span>س</span>
              <span>چ</span>
              <span>پ</span>
              <span>ج</span>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: '4px',
              textAlign: 'center'
            }}>
              {blanks.map(b => (
                <div key={`b-${b}`} style={{ height: '30px' }} />
              ))}

              {days.map(d => {
                const isSelected = viewYear === currentYear && viewMonth === currentMonth && d === currentDay;
                return (
                  <div
                    key={`d-${d}`}
                    onClick={() => handleSelectDay(d)}
                    style={{
                      height: '30px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '12px',
                      fontWeight: isSelected ? 'bold' : 'normal',
                      color: isSelected ? '#fff' : 'var(--text-primary)',
                      backgroundColor: isSelected ? 'var(--primary)' : 'transparent',
                      borderRadius: '50%',
                      cursor: 'pointer',
                      transition: 'background-color 0.15s ease',
                      boxShadow: isSelected ? '0 0 8px var(--primary-glow)' : 'none'
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = 'var(--bg-primary)';
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent';
                    }}
                  >
                    {d}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

// محاسبه فاصله بین دو نقطه جغرافیایی با فرمول Haversine (خروجی به متر)
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371000;
  const toRad = (deg) => deg * (Math.PI / 180);
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

// تقسیم نقاط GPS به بخش‌های جداگانه بر اساس حداکثر فاصله مجاز بین دو نقطه متوالی
const splitRouteByJumps = (points, maxJumpMeters = 500) => {
  if (points.length === 0) return [];
  const segments = [[points[0]]];
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const dist = haversineDistance(prev.lat, prev.lon, curr.lat, curr.lon);
    if (dist > maxJumpMeters) {
      segments.push([curr]);
    } else {
      segments[segments.length - 1].push(curr);
    }
  }
  return segments;
};

// نمونه‌برداری از نقاط: کاهش تعداد نقاط با حفظ اول و آخر
const samplePoints = (points, maxCount = 40) => {
  if (points.length <= maxCount) return points;
  const step = (points.length - 1) / (maxCount - 1);
  const sampled = [];
  for (let i = 0; i < maxCount - 1; i++) {
    sampled.push(points[Math.round(i * step)]);
  }
  sampled.push(points[points.length - 1]);
  return sampled;
};

// فراخوانی OSRM Match API جهت اتصال نقاط GPS به خیابان‌ها
const callOsrmMatch = async (points) => {
  const validPoints = points.filter(p => p && p.lat != null && p.lon != null && !isNaN(parseFloat(p.lat)) && !isNaN(parseFloat(p.lon)));
  if (validPoints.length < 2) return null;
  const coords = validPoints.map(p => `${parseFloat(p.lon)},${parseFloat(p.lat)}`).join(';');
  const radiuses = validPoints.map(() => '25').join(';');
  const url = `https://router.project-osrm.org/match/v1/driving/${coords}?overview=full&geometries=geojson&radiuses=${radiuses}&gaps=ignore`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`OSRM HTTP ${response.status}`);
  const data = await response.json();
  if (data.code === 'Ok' && data.matchings && data.matchings.length > 0) {
    const allCoords = [];
    for (const matching of data.matchings) {
      const roadCoords = matching.geometry.coordinates.map(c => [c[1], c[0]]);
      allCoords.push(...roadCoords);
    }
    return allCoords;
  }
  return null;
};

// اتصال یک بخش از مسیر GPS به خیابان‌ها
const snapSegmentToRoads = async (segmentPoints) => {
  try {
    const sampled = samplePoints(segmentPoints, 80);
    if (sampled.length < 2) return sampled.map(p => [p.lat, p.lon]);
    const result = await callOsrmMatch(sampled);
    if (result && result.length > 0) return result;
  } catch (e) {
    console.warn('OSRM match failed for segment:', e);
  }
  return segmentPoints.map(p => [p.lat, p.lon]);
};

const delayMs = (ms) => new Promise(r => setTimeout(r, ms));

// کامپوننت نمایش نقشه Leaflet با اتصال مسیر به خیابان‌ها (Road Snapping)
const LeafletMap = ({ points, visits = [] }) => {
  const mapRef = React.useRef(null);
  const mapInstance = React.useRef(null);
  const [isSnapping, setIsSnapping] = React.useState(false);

  React.useEffect(() => {
    const L = window.L;
    if (!L || !mapRef.current) return;

    let cancelled = false;

    if (mapInstance.current) {
      mapInstance.current.remove();
      mapInstance.current = null;
    }

    const defaultCenter = [36.2972, 59.6067];
    const center = points.length > 0 ? [points[0].lat, points[0].lon] : defaultCenter;
    const zoom = points.length > 0 ? 14 : 11;

    const map = L.map(mapRef.current, {
      center: center,
      zoom: zoom,
      zoomControl: true,
    });

    mapInstance.current = map;

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      subdomains: 'abcd',
      maxZoom: 20
    }).addTo(map);

    const processRoute = async () => {
      if (points.length === 0) return;

      setIsSnapping(true);

      const segments = splitRouteByJumps(points, 500);
      let allBounds = [];

      for (let si = 0; si < segments.length; si++) {
        if (cancelled) return;
        const seg = segments[si];
        if (seg.length < 2) continue;

        const roadCoords = await snapSegmentToRoads(seg);

        if (cancelled) return;

        if (roadCoords.length > 1) {
          L.polyline(roadCoords, {
            color: '#f97316',
            weight: 4,
            opacity: 0.85,
            smoothFactor: 1.5,
            lineJoin: 'round'
          }).addTo(map);
          allBounds.push(...roadCoords);
        }

        if (si < segments.length - 1) {
          await delayMs(300);
        }
      }

      if (cancelled) return;

      // مارکر شروع
      const sp = points[0];
      const startIcon = L.divIcon({
        html: '<div style="background:#22c55e;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 0 4px rgba(0,0,0,0.5);"></div>',
        className: 'custom-leaflet-icon',
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });
      L.marker([sp.lat, sp.lon], { icon: startIcon }).addTo(map).bindPopup(`
        <div style="font-family:Vazirmatn,Tahoma;font-size:11px;text-align:right;direction:rtl;">
          <strong>🏁 شروع مسیر</strong><br/>🕒 زمان: ${sp.time || 'نامشخص'}<br/>📍 ${sp.lat.toFixed(5)}, ${sp.lon.toFixed(5)}
        </div>
      `);

      // مارکر پایان
      const ep = points[points.length - 1];
      const endIcon = L.divIcon({
        html: '<div style="background:#ef4444;width:14px;height:14px;border-radius:50%;border:2px solid white;box-shadow:0 0 4px rgba(0,0,0,0.5);"></div>',
        className: 'custom-leaflet-icon',
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });
      L.marker([ep.lat, ep.lon], { icon: endIcon }).addTo(map).bindPopup(`
        <div style="font-family:Vazirmatn,Tahoma;font-size:11px;text-align:right;direction:rtl;">
          <strong>🛑 پایان مسیر</strong><br/>🕒 زمان: ${ep.time || 'نامشخص'}<br/>📍 ${ep.lat.toFixed(5)}, ${ep.lon.toFixed(5)}
        </div>
      `);

      // مارکرهای مشتریان بازدیدشده
      if (visits && visits.length > 0) {
        visits.forEach((v) => {
          const vLat = parseFloat(v.lat);
          const vLon = parseFloat(v.lon);
          if (isNaN(vLat) || isNaN(vLon)) return;

          const isOrder = v.visitType === 'order';
          const bgColor = isOrder ? '#8b5cf6' : '#f59e0b';
          const emoji = isOrder ? '🛒' : '🚫';
          const typeLabel = isOrder ? 'سفارش' : 'عدم سفارش';

          const iconHtml = `<div style="background:${bgColor};width:20px;height:20px;border-radius:50%;border:2.5px solid white;box-shadow:0 0 6px rgba(0,0,0,0.4);display:flex;align-items:center;justify-content:center;font-size:10px;">${emoji}</div>`;
          const customIcon = L.divIcon({
            html: iconHtml,
            className: 'custom-leaflet-icon',
            iconSize: [20, 20],
            iconAnchor: [10, 10]
          });

          L.marker([vLat, vLon], { icon: customIcon }).addTo(map).bindPopup(`
            <div style="font-family:Vazirmatn,Tahoma;font-size:11px;text-align:right;direction:rtl;min-width:140px;">
              <strong style="color:${bgColor};">${emoji} ${typeLabel}</strong><br/>
              <span style="font-size:10px;color:#666;">کد حساب:</span> <strong>${v.codeTafzil || '—'}</strong><br/>
              <span style="font-size:10px;color:#666;">مشتری:</span> <strong>${v.customerName || '—'}</strong><br/>
              ${v.visitTime ? `🕒 زمان: ${v.visitTime}` : ''}
            </div>
          `);

          allBounds.push([vLat, vLon]);
        });
      }

      try {
        if (allBounds.length > 0) {
          map.fitBounds(allBounds, { padding: [40, 40] });
        }
      } catch (e) {
        console.warn('Error fitting bounds:', e);
      }

      if (!cancelled) setIsSnapping(false);
    };

    processRoute();

    return () => {
      cancelled = true;
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [points, visits]);

  if (!window.L) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
        🔄 در حال بارگذاری ماژول نقشه...
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      <div
        ref={mapRef}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: '12px',
          border: '1px solid var(--border-color)',
          zIndex: 1
        }}
      />
      {isSnapping && (
        <div style={{
          position: 'absolute',
          top: '10px',
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 1000,
          background: 'rgba(0,0,0,0.75)',
          color: '#fff',
          padding: '6px 16px',
          borderRadius: '20px',
          fontSize: '11px',
          fontFamily: 'Vazirmatn, Tahoma',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          backdropFilter: 'blur(4px)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
        }}>
          <span className="loading-spinner" style={{ width: '12px', height: '12px' }}>⏳</span>
          در حال اتصال مسیر به خیابان‌ها...
        </div>
      )}
    </div>
  );
};


const Reports = ({ user, onNavigate, onUpdateTitle, setCustomBackHandler }) => {
  const [activeReport, setActiveReport] = useState('inventory'); // 'inventory', 'performance', 'cardex', 'customer-balance', 'visitor-sales', 'customer-factors'
  const [searchQuery, setSearchQuery] = useState('');

  // تنظیمات گزارش فروش بازاریاب (سرجمع)
  const [visitorSalesData, setVisitorSalesData] = useState([]);
  const [visitorSalesLoading, setVisitorSalesLoading] = useState(false);
  const [visitorSalesError, setVisitorSalesError] = useState(null);
  const [salesDateOption, setSalesDateOption] = useState('daily'); // 'daily', 'monthly', 'custom'
  const [isSalesFilterCollapsed, setIsSalesFilterCollapsed] = useState(false);

  const initialShamsiDate = React.useMemo(() => {
    return moment().format('jYYYY/jMM/jDD');
  }, []);

  // تنظیمات نقشه و مسیر بازاریاب
  const [routeVisitorList, setRouteVisitorList] = useState([]);
  const [selectedRouteVisitorId, setSelectedRouteVisitorId] = useState('');
  const [routeDate, setRouteDate] = useState(initialShamsiDate);
  const [visitorRoutePoints, setVisitorRoutePoints] = useState([]);
  const [visitorRouteStats, setVisitorRouteStats] = useState({
    countOrder: 0,
    countNotOrder: 0,
    countVisit: 0,
    sumTotalPrice: 0,
    avgPriceOrder: 0
  });
  const [visitorRouteVisits, setVisitorRouteVisits] = useState([]);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState(null);

  const [salesFromDate, setSalesFromDate] = useState(initialShamsiDate);
  const [salesToDate, setSalesToDate] = useState(initialShamsiDate);
  const [selectedSalesMonth, setSelectedSalesMonth] = useState(() => {
    return parseInt(moment().format('jM'));
  });
  const [selectedSalesYear, setSelectedSalesYear] = useState(() => {
    return moment().jYear();
  });

  // تنظیمات تاریخ گزارش فاکتورهای مشتری
  const [factorsDateOption, setFactorsDateOption] = useState('daily'); // 'daily', 'monthly', 'custom'
  const [isFactorsFilterCollapsed, setIsFactorsFilterCollapsed] = useState(false);
  const [factorsFromDate, setFactorsFromDate] = useState(initialShamsiDate);
  const [factorsToDate, setFactorsToDate] = useState(initialShamsiDate);
  const [selectedFactorsMonth, setSelectedFactorsMonth] = useState(() => {
    return parseInt(moment().format('jM'));
  });
  const [selectedFactorsYear, setSelectedFactorsYear] = useState(() => {
    return moment().jYear();
  });

  // تنظیمات تاریخ گزارش برگشت از فروش
  const [returnsDateOption, setReturnsDateOption] = useState('daily'); // 'daily', 'monthly', 'custom'
  const [isReturnsFilterCollapsed, setIsReturnsFilterCollapsed] = useState(false);
  const [returnsFromDate, setReturnsFromDate] = useState(initialShamsiDate);
  const [returnsToDate, setReturnsToDate] = useState(initialShamsiDate);
  const [selectedReturnsMonth, setSelectedReturnsMonth] = useState(() => {
    return parseInt(moment().format('jM'));
  });
  const [selectedReturnsYear, setSelectedReturnsYear] = useState(() => {
    return moment().jYear();
  });

  const handleChangeSalesMonth = (monthValue, yearValue) => {
    const y = yearValue || moment().jYear();
    let from = '';
    let to = '';
    if (monthValue < 7) {
      from = `${y}/${String(monthValue).padStart(2, '0')}/01`;
      to = `${y}/${String(monthValue).padStart(2, '0')}/31`;
    } else if (monthValue >= 7 && monthValue < 12) {
      from = `${y}/${String(monthValue).padStart(2, '0')}/01`;
      to = `${y}/${String(monthValue).padStart(2, '0')}/30`;
    } else if (monthValue === 12) {
      from = `${y}/${String(monthValue).padStart(2, '0')}/01`;
      const isLeap = moment.jIsLeapYear(y);
      to = `${y}/${String(monthValue).padStart(2, '0')}/${isLeap ? '30' : '29'}`;
    }
    setSalesFromDate(from);
    setSalesToDate(to);
  };

  useEffect(() => {
    if (salesDateOption === 'daily') {
      setSalesFromDate(initialShamsiDate);
      setSalesToDate(initialShamsiDate);
    } else if (salesDateOption === 'monthly') {
      handleChangeSalesMonth(selectedSalesMonth, selectedSalesYear);
    }
  }, [salesDateOption, selectedSalesMonth, selectedSalesYear, initialShamsiDate]);

  const handleChangeFactorsMonth = (monthValue, yearValue) => {
    const y = yearValue || moment().jYear();
    let from = '';
    let to = '';
    if (monthValue < 7) {
      from = `${y}/${String(monthValue).padStart(2, '0')}/01`;
      to = `${y}/${String(monthValue).padStart(2, '0')}/31`;
    } else if (monthValue >= 7 && monthValue < 12) {
      from = `${y}/${String(monthValue).padStart(2, '0')}/01`;
      to = `${y}/${String(monthValue).padStart(2, '0')}/30`;
    } else if (monthValue === 12) {
      from = `${y}/${String(monthValue).padStart(2, '0')}/01`;
      const isLeap = moment.jIsLeapYear(y);
      to = `${y}/${String(monthValue).padStart(2, '0')}/${isLeap ? '30' : '29'}`;
    }
    setFactorsFromDate(from);
    setFactorsToDate(to);
  };

  useEffect(() => {
    if (factorsDateOption === 'daily') {
      setFactorsFromDate(initialShamsiDate);
      setFactorsToDate(initialShamsiDate);
    } else if (factorsDateOption === 'monthly') {
      handleChangeFactorsMonth(selectedFactorsMonth, selectedFactorsYear);
    }
  }, [factorsDateOption, selectedFactorsMonth, selectedFactorsYear, initialShamsiDate]);

  const handleChangeReturnsMonth = (monthValue, yearValue) => {
    const y = yearValue || moment().jYear();
    let from = '';
    let to = '';
    if (monthValue < 7) {
      from = `${y}/${String(monthValue).padStart(2, '0')}/01`;
      to = `${y}/${String(monthValue).padStart(2, '0')}/31`;
    } else if (monthValue >= 7 && monthValue < 12) {
      from = `${y}/${String(monthValue).padStart(2, '0')}/01`;
      to = `${y}/${String(monthValue).padStart(2, '0')}/30`;
    } else if (monthValue === 12) {
      from = `${y}/${String(monthValue).padStart(2, '0')}/01`;
      const isLeap = moment.jIsLeapYear(y);
      to = `${y}/${String(monthValue).padStart(2, '0')}/${isLeap ? '30' : '29'}`;
    }
    setReturnsFromDate(from);
    setReturnsToDate(to);
  };

  useEffect(() => {
    if (returnsDateOption === 'daily') {
      setReturnsFromDate(initialShamsiDate);
      setReturnsToDate(initialShamsiDate);
    } else if (returnsDateOption === 'monthly') {
      handleChangeReturnsMonth(selectedReturnsMonth, selectedReturnsYear);
    }
  }, [returnsDateOption, selectedReturnsMonth, selectedReturnsYear, initialShamsiDate]);

  const handleFetchVisitorSales = async () => {
    setVisitorSalesLoading(true);
    setVisitorSalesError(null);
    try {
      const data = await api.getBazaryabSarjam(user.dbName, salesFromDate, salesToDate, user.code);
      setVisitorSalesData(data || []);
      setIsSalesFilterCollapsed(true); // جمع کردن خودکار فیلترها پس از دریافت موفق گزارش
    } catch (err) {
      console.error(err);
      setVisitorSalesError('خطا در دریافت گزارش فروش بازاریاب از سرور.');
    } finally {
      setVisitorSalesLoading(false);
    }
  };

  // تنظیمات گزارش کارتکس کالا
  const [stores, setStores] = useState([]);
  const [selectedStore, setSelectedStore] = useState('');
  const [selectedProductCode, setSelectedProductCode] = useState('');
  const [showProductSearch, setShowProductSearch] = useState(false);
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [cardexData, setCardexData] = useState([]);
  const [cardexLoading, setCardexLoading] = useState(false);
  const [cardexError, setCardexError] = useState(null);

  // تنظیمات گزارش موجودی کالا به تفکیک انبار (آنلاین)
  const [inventoryStores, setInventoryStores] = useState([]);
  const [selectedInventoryStore, setSelectedInventoryStore] = useState('');
  const [inventoryData, setInventoryData] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventoryError, setInventoryError] = useState(null);

  // تنظیمات گزارش مانده حساب مشتریان
  const [mandeData, setMandeData] = useState(() => {
    const reportMode = sessionStorage.getItem('report_mode');
    const currentKey = `${user.dbName}_${user.code}`;
    
    if (reportsCache.cacheKey === currentKey) {
      const data = reportMode === 'invoice' ? reportsCache.cachedInvoice : reportsCache.cachedMande;
      if (data) return data;
    }
    return [];
  });
  const [mandeLoading, setMandeLoading] = useState(false);
  const [mandeError, setMandeError] = useState(null);
  const [showZeroBalance, setShowZeroBalance] = useState(false);
  const [isInvoiceFilterCollapsed, setIsInvoiceFilterCollapsed] = useState(false);
  const [mandeSearchQuery, setMandeSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('title-asc'); // 'title-asc', 'title-desc', 'mande-asc', 'mande-desc'
  const [visibleMandeCount, setVisibleMandeCount] = useState(50);

  // صورت حساب مشتری (Invoice Statement Detail)
  const [selectedMandeCustomer, setSelectedMandeCustomer] = useState(null);
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);

  const [invoiceData, setInvoiceData] = useState([]);
  const [invoiceLoading, setInvoiceLoading] = useState(false);
  const [invoiceError, setInvoiceError] = useState(null);

  // محاسبه مانده مؤثر: اگر مشتری از مانده‌حساب انتخاب شده mande دارد، از آن استفاده کن
  // وگرنه مجموع تراکنش‌های صورت‌حساب را حساب کن
  const effectiveMande = React.useMemo(() => {
    if (selectedMandeCustomer?.mande !== undefined) {
      return { mande: selectedMandeCustomer.mande, vaz: selectedMandeCustomer.vaz || (selectedMandeCustomer.mande > 0 ? 'بد' : 'خوب') };
    }
    if (invoiceData.length > 0) {
      const total = invoiceData.reduce((sum, item) => sum + (item.mab || 0), 0);
      return { mande: total, vaz: total > 0 ? 'بد' : total < 0 ? 'خوب' : 'تسویه' };
    }
    return null;
  }, [selectedMandeCustomer, invoiceData]);

  // اقلام فاکتور فروش (Factor Body Detail)
  const [selectedFactor, setSelectedFactor] = useState(null); // { num, date_insert, description, totalPrice }
  const [factorBodyData, setFactorBodyData] = useState([]);
  const [factorLoading, setFactorLoading] = useState(false);
  const [factorError, setFactorError] = useState(null);

  // تنظیمات لیست فاکتورهای مشتری (Factors)
  const [factorsListData, setFactorsListData] = useState([]);
  const [factorsListLoading, setFactorsListLoading] = useState(false);
  const [factorsListError, setFactorsListError] = useState(null);
  const [factorsSearchQuery, setFactorsSearchQuery] = useState('');
  const [selectedFactorItem, setSelectedFactorItem] = useState(null); // آیتم فاکتور انتخاب‌شده از لیست فاکتورهای مشتری
  const [factorItemBodyData, setFactorItemBodyData] = useState([]);
  const [factorItemBodyLoading, setFactorItemBodyLoading] = useState(false);
  const [factorItemBodyError, setFactorItemBodyError] = useState(null);
  const [isFactorHeaderCollapsed, setIsFactorHeaderCollapsed] = useState(false);

  // تنظیمات چک های تایید نشده
  const [unconfirmedChequesData, setUnconfirmedChequesData] = useState([]);
  const [unconfirmedChequesLoading, setUnconfirmedChequesLoading] = useState(false);
  const [unconfirmedChequesError, setUnconfirmedChequesError] = useState(null);
  const [chequesSearchQuery, setChequesSearchQuery] = useState('');

  // تنظیمات برگشت از فروش (Returns)
  const [returnsListData, setReturnsListData] = useState([]);
  const [returnsListLoading, setReturnsListLoading] = useState(false);
  const [returnsListError, setReturnsListError] = useState(null);
  const [returnsSearchQuery, setReturnsSearchQuery] = useState('');
  const [selectedReturnItem, setSelectedReturnItem] = useState(null); // آیتم برگشتی انتخاب‌شده از لیست برگشت از فروش
  const [returnItemBodyData, setReturnItemBodyData] = useState([]);
  const [returnItemBodyLoading, setReturnItemBodyLoading] = useState(false);
  const [returnItemBodyError, setReturnItemBodyError] = useState(null);
  const [isReturnHeaderCollapsed, setIsReturnHeaderCollapsed] = useState(false);

  // تنظیمات گزارش سفارشات ثبت شده روی سرور (OrderServerReport)
  const [orderReportsData, setOrderReportsData] = useState([]);
  const [orderReportsLoading, setOrderReportsLoading] = useState(false);
  const [orderReportsError, setOrderReportsError] = useState(null);
  const [orderReportsSearchQuery, setOrderReportsSearchQuery] = useState('');
  const [orderReportsFromDate, setOrderReportsFromDate] = useState(initialShamsiDate);
  const [orderReportsToDate, setOrderReportsToDate] = useState(initialShamsiDate);
  const [visitorsList, setVisitorsList] = useState([]);
  const [selectedVisitorCode, setSelectedVisitorCode] = useState('');
  const [isOrderReportsFilterCollapsed, setIsOrderReportsFilterCollapsed] = useState(false);

  // تنظیمات گزارش عملکرد بازاریاب‌ها (Performance)
  const [performanceListData, setPerformanceListData] = useState([]);
  const [performanceLoading, setPerformanceLoading] = useState(false);
  const [performanceError, setPerformanceError] = useState(null);
  const [performanceFromDate, setPerformanceFromDate] = useState(initialShamsiDate);
  const [performanceToDate, setPerformanceToDate] = useState(initialShamsiDate);
  const [performanceSearchQuery, setPerformanceSearchQuery] = useState('');
  const [expandedVisitorCodes, setExpandedVisitorCodes] = useState([]);
  const [isPerformanceFilterCollapsed, setIsPerformanceFilterCollapsed] = useState(false);

  // تنظیمات تایید سرپرست
  const [supervisorOrders, setSupervisorOrders] = useState([]);
  const [supervisorLoading, setSupervisorLoading] = useState(false);
  const [supervisorError, setSupervisorError] = useState(null);
  const [supervisorSearchQuery, setSupervisorSearchQuery] = useState('');
  const [supervisorSortBy, setSupervisorSortBy] = useState('date-desc');
  const [expandedSupervisorOrders, setExpandedSupervisorOrders] = useState([]);
  const [supervisorOrderItems, setSupervisorOrderItems] = useState({});
  const [supervisorItemsLoading, setSupervisorItemsLoading] = useState({});

  // تنظیمات تایید مدیر فروش
  const [managerOrders, setManagerOrders] = useState([]);
  const [managerLoading, setManagerLoading] = useState(false);
  const [managerError, setManagerError] = useState(null);
  const [managerSearchQuery, setManagerSearchQuery] = useState('');
  const [managerSortBy, setManagerSortBy] = useState('date-desc');
  const [expandedManagerOrders, setExpandedManagerOrders] = useState([]);
  const [managerOrderItems, setManagerOrderItems] = useState({});
  const [managerItemsLoading, setManagerItemsLoading] = useState({});

  // تنظیمات اعلامیه چک برگشتی
  const [chequesData, setChequesData] = useState([]);
  const [chequesLoading, setChequesLoading] = useState(false);
  const [chequesError, setChequesError] = useState(null);
  const [returnedChequesSearchQuery, setReturnedChequesSearchQuery] = useState('');
  const [chequesSortBy, setChequesSortBy] = useState('customer-asc');

  // تنظیمات لیست قیمت
  const [dafater, setDafater] = useState([]);
  const [selectedDaftarId, setSelectedDaftarId] = useState('');
  const [priceListData, setPriceListData] = useState([]);
  const [priceListLoading, setPriceListLoading] = useState(false);
  const [priceListError, setPriceListError] = useState(null);
  const [priceListSearchQuery, setPriceListSearchQuery] = useState('');
  const [urlProductImage, setUrlProductImage] = useState('');

  useEffect(() => {
    setIsHeaderCollapsed(false);
  }, [selectedMandeCustomer]);

  useEffect(() => {
    setVisibleMandeCount(50);
  }, [mandeSearchQuery, sortBy, showZeroBalance, activeReport]);



  const handleTabChange = (tabName) => {
    setActiveReport(tabName);
    setSelectedMandeCustomer(null);
    setSelectedFactor(null);
    setSelectedFactorItem(null);
    setChequesSearchQuery('');
    setSelectedReturnItem(null);
    setReturnsSearchQuery('');
    setOrderReportsSearchQuery('');
    setSelectedVisitorCode('');
    setPerformanceSearchQuery('');
    setExpandedVisitorCodes([]);
  };

  useEffect(() => {
    const activeTabParam = sessionStorage.getItem('active_report_tab');
    if (activeTabParam) {
      setActiveReport(activeTabParam);
      sessionStorage.removeItem('active_report_tab');
    }
  }, []);

  // بارگیری محصولات از دیتابیس لوکال برای سرچ و لیست‌ها
  const localProducts = useLiveQuery(() => db.products.toArray(), [], []);

  // ۱. گزارش موجودی کالاها (آنلاین و به تفکیک انبار)
  // بارگیری انبارها در لود تب موجودی کالا
  useEffect(() => {
    if (activeReport === 'inventory') {
      const loadStores = async () => {
        const list = await getSetting('stores_list', []);
        setInventoryStores(list);
        if (list.length > 0) {
          // بررسی وجود انبار با کد 1، در غیر این صورت اولین انبار
          const store1 = list.find(s => (s.code_store === 1 || s.code_store === '1' || s.value === 1 || s.value === '1'));
          if (store1) {
            setSelectedInventoryStore(store1.code_store || store1.value);
          } else {
            setSelectedInventoryStore(list[0].code_store || list[0].value || '');
          }
        }
      };
      loadStores();
    }
  }, [activeReport]);

  // دریافت اطلاعات موجودی کالا به صورت آنلاین
  const handleFetchInventory = async (storeCode) => {
    const code = storeCode || selectedInventoryStore;
    if (!code) return;

    setInventoryLoading(true);
    setInventoryError(null);
    try {
      const data = await api.getMojodiKala(user.dbName, code);
      setInventoryData(data || []);
    } catch (err) {
      console.error(err);
      setInventoryError('خطا در دریافت اطلاعات موجودی کالا از سرور.');
    } finally {
      setInventoryLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'inventory' && selectedInventoryStore) {
      handleFetchInventory(selectedInventoryStore);
    }
  }, [selectedInventoryStore, activeReport]);

  // فیلتر و جستجوی کدهای محلی برای لیست سریع کالاها
  const filteredQuickProducts = React.useMemo(() => {
    let list = [...(localProducts || [])];
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        item => (item.productName?.toLowerCase() || '').includes(q) || 
                (item.productCode?.toString() || '').includes(q)
      );
    }
    return list;
  }, [localProducts, searchQuery]);

  // ۲. گزارش عملکرد روزانه ویزیتور (این بخش به صورت آنلاین از سرور واکشی می‌شود)

  // ۳. بارگیری انبارها در لود تب کارتکس
  useEffect(() => {
    if (activeReport === 'cardex') {
      const loadStores = async () => {
        const list = await getSetting('stores_list', []);
        setStores(list);
        if (list.length > 0) {
          setSelectedStore(list[0].code_store || list[0].value || '');
        }
      };
      loadStores();
    }
  }, [activeReport]);

  // دریافت اطلاعات کارتکس کالا به صورت آنلاین
  const handleFetchCardex = async () => {
    if (!selectedProductCode) {
      alert('لطفاً ابتدا کالا را انتخاب کنید.');
      return;
    }
    if (!selectedStore) {
      alert('لطفاً ابتدا انبار را انتخاب کنید.');
      return;
    }

    setCardexLoading(true);
    setCardexError(null);
    setCardexData([]);

    try {
      const data = await api.getKartex(user.dbName, selectedProductCode, selectedStore);
      setCardexData(data || []);
    } catch (err) {
      console.error(err);
      setCardexError('خطا در دریافت اطلاعات کارتکس کالا از سرور.');
    } finally {
      setCardexLoading(false);
    }
  };

  // فراخوانی خودکار کارتکس کالا به محض تغییر کالا یا انبار
  useEffect(() => {
    if (activeReport === 'cardex' && selectedProductCode && selectedStore) {
      handleFetchCardex();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProductCode, selectedStore, activeReport]);

  // ۴. بارگیری مانده حساب مشتریان به صورت آنلاین در لود تب مربوطه
  const handleFetchMande = async () => {
    setMandeLoading(true);
    setMandeError(null);
    try {
      const reportMode = sessionStorage.getItem('report_mode');
      const currentKey = `${user.dbName}_${user.code}`;
      
      // مطمئن شویم کلید کش بروز است
      if (reportsCache.cacheKey !== currentKey) {
        reportsCache.cacheKey = currentKey;
        reportsCache.cachedMande = null;
        reportsCache.cachedInvoice = null;
      }

      let data;
      if (reportMode === 'invoice') {
        data = await api.getCustomers(user.dbName, user.code);
        setMandeData(data || []);
        reportsCache.cachedInvoice = data || [];
      } else {
        data = await api.getMandeHesab(user.dbName, user.code);
        setMandeData(data || []);
        reportsCache.cachedMande = data || [];
      }
    } catch (err) {
      console.error(err);
      setMandeError('خطا در دریافت لیست مشتریان از سرور.');
    } finally {
      setMandeLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'customer-balance') {
      // فقط در صورتی خودکار لود کند که داده‌ای در استیت نباشد
      if (mandeData.length === 0) {
        handleFetchMande();
      }
    }
  }, [activeReport, mandeData.length]);

  // فیلتر و مرتب‌سازی داده‌های مانده حساب
  const filteredMandeData = React.useMemo(() => {
    let list = [...mandeData];

    // فیلتر عدم نمایش مانده صفر (فقط در حالت گزارش مانده حساب، نه صورت‌حساب کل مشتریان)
    const reportMode = sessionStorage.getItem('report_mode');
    if (!showZeroBalance && reportMode !== 'invoice') {
      list = list.filter(item => item.mande !== 0);
    }

    // فیلتر سرچ متنی
    if (mandeSearchQuery.trim() !== '') {
      const q = mandeSearchQuery.toLowerCase();
      list = list.filter(
        item => item.title?.toLowerCase().includes(q) ||
                (item.codeTafzil || item.code_Tafzil || item.code_tafzil || item.code_Tafzili || item.code_tafzili || item.CodeTafzil || item.CodeTafzili || '')?.toString().includes(q) ||
                item.address?.toLowerCase().includes(q)
      );
    }

    // مرتب‌سازی
    if (sortBy === 'title-asc') {
      list.sort((a, b) => a.title.localeCompare(b.title, 'fa'));
    } else if (sortBy === 'title-desc') {
      list.sort((a, b) => b.title.localeCompare(a.title, 'fa'));
    } else if (sortBy === 'mande-asc') {
      list.sort((a, b) => a.mande - b.mande);
    } else if (sortBy === 'mande-desc') {
      list.sort((a, b) => b.mande - a.mande);
    }

    return list;
  }, [mandeData, showZeroBalance, mandeSearchQuery, sortBy]);

  // فراخوانی آنلاین ریز صورت‌حساب برای مشتری انتخاب شده
  const handleFetchInvoice = async (customer) => {
    setSelectedMandeCustomer(customer);
    setInvoiceLoading(true);
    setInvoiceError(null);
    setInvoiceData([]);
    try {
      const code = customer.codeTafzil || customer.code_Tafzil || customer.code_tafzil || customer.code_Tafzili || customer.code_tafzili || customer.CodeTafzil || customer.CodeTafzili;
    const data = await api.getInvoice(user.dbName, code);
      setInvoiceData(data || []);
    } catch (err) {
      console.error(err);
      setInvoiceError('خطا در دریافت صورت‌حساب مشتری از سرور.');
    } finally {
      setInvoiceLoading(false);
    }
  };

  // دریافت آنلاین اقلام فاکتور فروش (بدنه فاکتور)
  const handleFetchFactorBody = async (factor) => {
    setSelectedFactor(factor);
    setFactorLoading(true);
    setFactorError(null);
    setFactorBodyData([]);
    try {
      const data = await api.getFactorBody(user.dbName, factor.num);
      setFactorBodyData(data || []);
    } catch (err) {
      console.error(err);
      setFactorError('خطا در دریافت اقلام فاکتور از سرور.');
    } finally {
      setFactorLoading(false);
    }
  };

  // ======== لیست فاکتورهای مشتری (تب جدید customer-factors) ========
  const handleFetchFactorsList = async (from = factorsFromDate, to = factorsToDate) => {
    setFactorsListLoading(true);
    setFactorsListError(null);
    try {
      const data = await api.getFactors(user.dbName, user.code, from, to);
      setFactorsListData(data || []);
      if (data && data.length > 0) {
        setIsFactorsFilterCollapsed(true);
      } else {
        setIsFactorsFilterCollapsed(false);
      }
    } catch (err) {
      console.error(err);
      setFactorsListError('خطا در دریافت لیست فاکتورها از سرور.');
    } finally {
      setFactorsListLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'customer-factors') {
      handleFetchFactorsList(factorsFromDate, factorsToDate);
    }
  }, [activeReport, factorsFromDate, factorsToDate]);

  const filteredFactorsList = React.useMemo(() => {
    let list = [...factorsListData];
    if (factorsSearchQuery.trim() !== '') {
      const q = toEnglishDigits(factorsSearchQuery.trim()).toLowerCase();
      list = list.filter(
        item => (item.title?.toLowerCase() || '').includes(q) ||
                (toEnglishDigits(item.num)?.toLowerCase() || '').includes(q) ||
                (toEnglishDigits(item.code_Tafzili)?.toLowerCase() || '').includes(q)
      );
    }
    return list;
  }, [factorsListData, factorsSearchQuery]);

  // ======== لیست چک‌های بنفش تایید نشده (تب جدید unconfirmed-cheques) ========
  const handleFetchUnconfirmedCheques = async () => {
    setUnconfirmedChequesLoading(true);
    setUnconfirmedChequesError(null);
    try {
      const data = await api.getCheckBanafshNotRegistred(user.dbName, user.code);
      setUnconfirmedChequesData(data || []);
    } catch (err) {
      console.error(err);
      setUnconfirmedChequesError('خطا در دریافت لیست چک‌های تایید نشده از سرور.');
    } finally {
      setUnconfirmedChequesLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'unconfirmed-cheques' && unconfirmedChequesData.length === 0) {
      handleFetchUnconfirmedCheques();
    }
  }, [activeReport]);

  const filteredChequesList = React.useMemo(() => {
    let list = [...unconfirmedChequesData];
    if (chequesSearchQuery.trim() !== '') {
      const q = toEnglishDigits(chequesSearchQuery.trim()).toLowerCase();
      list = list.filter(
        item => (item.title?.toLowerCase() || '').includes(q) ||
                (toEnglishDigits(item.shomare_Check)?.toLowerCase() || '').includes(q) ||
                (toEnglishDigits(item.shomare_sayadi)?.toLowerCase() || '').includes(q) ||
                (toEnglishDigits(item.code_Tafzili)?.toLowerCase() || '').includes(q)
      );
    }
    return list;
  }, [unconfirmedChequesData, chequesSearchQuery]);

  // دریافت بدنه فاکتور انتخاب‌شده از لیست فاکتورهای مشتری
  const handleFetchFactorItemBody = async (factor) => {
    setSelectedFactorItem(factor);
    setFactorItemBodyLoading(true);
    setFactorItemBodyError(null);
    setFactorItemBodyData([]);
    setIsFactorHeaderCollapsed(false);
    try {
      const data = await api.getFactorBody(user.dbName, factor.num);
      setFactorItemBodyData(data || []);
    } catch (err) {
      console.error(err);
      setFactorItemBodyError('خطا در دریافت اقلام فاکتور از سرور.');
    } finally {
      setFactorItemBodyLoading(false);
    }
  };

  // ======== لیست برگشت از فروش (تب جدید sales-returns) ========
  const handleFetchReturnsList = async (from = returnsFromDate, to = returnsToDate) => {
    setReturnsListLoading(true);
    setReturnsListError(null);
    try {
      const data = await api.getBarFroosh(user.dbName, user.code, from, to);
      setReturnsListData(data || []);
      if (data && data.length > 0) {
        setIsReturnsFilterCollapsed(true);
      } else {
        setIsReturnsFilterCollapsed(false);
      }
    } catch (err) {
      console.error(err);
      setReturnsListError('خطا در دریافت لیست مرجوعی‌ها از سرور.');
    } finally {
      setReturnsListLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'sales-returns') {
      handleFetchReturnsList(returnsFromDate, returnsToDate);
    }
  }, [activeReport, returnsFromDate, returnsToDate]);

  // دریافت گزارش سفارشات ثبت شده روی سرور
  const handleFetchOrderReports = async (fDate, tDate) => {
    setOrderReportsLoading(true);
    setOrderReportsError(null);
    try {
      const activeFrom = fDate || orderReportsFromDate;
      const activeTo = tDate || orderReportsToDate;
      const fromD = toEnglishDigits(activeFrom);
      const toD = toEnglishDigits(activeTo);
      const res = await api.getReportOrder(user.dbName, fromD, toD, user.code);
      setOrderReportsData(res || []);
    } catch (err) {
      console.error(err);
      setOrderReportsError('خطا در دریافت گزارش سفارشات سرور. لطفاً ارتباط خود را بررسی کنید.');
    } finally {
      setOrderReportsLoading(false);
    }
  };

  // بارگیری ویزیتورها و گزارشات در لود تب گزارش سفارشات
  useEffect(() => {
    if (activeReport === 'order-reports') {
      const loadVisitors = async () => {
        try {
          const list = await api.getListVisitor(user.dbName, user.code);
          setVisitorsList(list || []);
        } catch (err) {
          console.error('Failed to load visitors:', err);
        }
      };
      loadVisitors();
      handleFetchOrderReports(orderReportsFromDate, orderReportsToDate);
    }
  }, [activeReport]);

  // فیلتر محلی داده‌های سفارشات سرور
  const filteredOrderReportsList = React.useMemo(() => {
    let list = [...orderReportsData];

    // فیلتر بر اساس بازاریاب انتخاب‌شده
    if (selectedVisitorCode !== '') {
      list = list.filter(item => item.visitorCode === selectedVisitorCode);
    }

    // فیلتر بر اساس متن جستجو
    if (orderReportsSearchQuery.trim() !== '') {
      const q = toEnglishDigits(orderReportsSearchQuery.trim()).toLowerCase();
      list = list.filter(
        item => 
          (item.customerTitle?.toLowerCase() || '').includes(q) ||
          (item.customerCode?.toLowerCase() || '').includes(q) ||
          (item.visitorTitle?.toLowerCase() || '').includes(q) ||
          (item.visitorCode?.toLowerCase() || '').includes(q) ||
          (toEnglishDigits(item.num_a)?.toLowerCase() || '').includes(q) ||
          (item.sharhOrder?.toLowerCase() || '').includes(q) ||
          (item.sharh?.toLowerCase() || '').includes(q)
      );
    }

    return list;
  }, [orderReportsData, selectedVisitorCode, orderReportsSearchQuery]);

  // دریافت گزارش عملکرد بازاریاب از سرور
  const handleFetchPerformanceReport = async (fDate, tDate) => {
    setPerformanceLoading(true);
    setPerformanceError(null);
    try {
      const activeFrom = fDate || performanceFromDate;
      const activeTo = tDate || performanceToDate;
      const fromD = toEnglishDigits(activeFrom);
      const toD = toEnglishDigits(activeTo);
      const res = await api.getVisitorPerformance(user.dbName, fromD, toD, user.code);
      setPerformanceListData(res || []);
    } catch (err) {
      console.error(err);
      setPerformanceError('خطا در دریافت گزارش عملکرد بازاریاب. لطفاً ارتباط خود را بررسی کنید.');
    } finally {
      setPerformanceLoading(false);
    }
  };

  // بارگیری خودکار عملکرد بازاریاب در لود تب عملکرد
  useEffect(() => {
    if (activeReport === 'performance') {
      handleFetchPerformanceReport(performanceFromDate, performanceToDate);
    }
  }, [activeReport]);

  // دسته‌بندی درختی داده‌های خام سرور بر اساس بازاریاب
  const groupedPerformanceData = React.useMemo(() => {
    const groups = [];
    let currentVisitor = null;

    (performanceListData || []).forEach(item => {
      if (item.radif === 1) {
        currentVisitor = {
          visitorCode: item.visitorCode,
          visitorName: item.visitorName,
          details: [],
          summary: null
        };
        groups.push(currentVisitor);
      } else if (item.shomare === '') {
        if (currentVisitor) {
          currentVisitor.summary = {
            countOrder: item.countOrder,
            co: item.co,
            sumPriceGroup: item.sumPriceGroup
          };
        }
      } else {
        if (currentVisitor) {
          currentVisitor.details.push({
            shomare: item.shomare,
            insertDate: item.insertDate,
            insertTime: item.insertTime,
            customerName: item.customerName,
            priceKol: item.priceKol,
            reason: item.reason
          });
        }
      }
    });

    return groups;
  }, [performanceListData]);

  // فیلتر محلی داده‌های دسته‌بندی شده عملکرد
  const filteredGroupedPerformanceData = React.useMemo(() => {
    if (performanceSearchQuery.trim() === '') return groupedPerformanceData;

    const q = toEnglishDigits(performanceSearchQuery.trim()).toLowerCase();
    return groupedPerformanceData.filter(visitor => {
      // بررسی همخوانی نام یا کد بازاریاب
      const visitorMatch = (visitor.visitorName?.toLowerCase() || '').includes(q) ||
                           (visitor.visitorCode?.toLowerCase() || '').includes(q);
      
      if (visitorMatch) return true;

      // بررسی همخوانی نام مشتری یا شماره در جزئیات
      const detailMatch = visitor.details.some(detail => 
        (detail.customerName?.toLowerCase() || '').includes(q) ||
        (toEnglishDigits(detail.shomare)?.toLowerCase() || '').includes(q) ||
        (detail.reason?.toLowerCase() || '').includes(q)
      );

      return detailMatch;
    });
  }, [groupedPerformanceData, performanceSearchQuery]);

  const toggleVisitorExpanded = (visitorCode) => {
    setExpandedVisitorCodes(prev => 
      prev.includes(visitorCode) 
        ? prev.filter(code => code !== visitorCode) 
        : [...prev, visitorCode]
    );
  };

  const filteredReturnsList = React.useMemo(() => {
    let list = [...returnsListData];
    if (returnsSearchQuery.trim() !== '') {
      const q = toEnglishDigits(returnsSearchQuery.trim()).toLowerCase();
      list = list.filter(
        item => (item.title?.toLowerCase() || '').includes(q) ||
                (toEnglishDigits(item.num)?.toLowerCase() || '').includes(q) ||
                (toEnglishDigits(item.num_Factor)?.toLowerCase() || '').includes(q) ||
                (toEnglishDigits(item.code_Tafzili)?.toLowerCase() || '').includes(q)
      );
    }
    return list;
  }, [returnsListData, returnsSearchQuery]);

  // دریافت بدنه فاکتور مرجوعی انتخاب‌شده
  const handleFetchReturnItemBody = async (returnItem) => {
    setSelectedReturnItem(returnItem);
    setReturnItemBodyLoading(true);
    setReturnItemBodyError(null);
    setReturnItemBodyData([]);
    setIsReturnHeaderCollapsed(false);
    try {
      const data = await api.getBarFrooshBody(user.dbName, returnItem.num);
      setReturnItemBodyData(data || []);
    } catch (err) {
      console.error(err);
      setReturnItemBodyError('خطا در دریافت اقلام مرجوعی از سرور.');
    } finally {
      setReturnItemBodyLoading(false);
    }
  };

  // === منطق و توابع تایید سرپرست ===
  const handleFetchSupervisorOrders = async () => {
    setSupervisorLoading(true);
    setSupervisorError(null);
    try {
      const data = await api.getOrderResiveds(user.dbName, user.code);
      const filtered = (data || []).filter(x => x.taeedSarparast === 0);
      setSupervisorOrders(filtered);
    } catch (err) {
      console.error(err);
      setSupervisorError('خطا در دریافت لیست سفارشات سرپرست از سرور.');
    } finally {
      setSupervisorLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'supervisor-approval') {
      handleFetchSupervisorOrders();
    }
  }, [activeReport]);

  const handleFetchSupervisorOrderItems = async (orderNum) => {
    if (supervisorOrderItems[orderNum]) return;
    
    setSupervisorItemsLoading(prev => ({ ...prev, [orderNum]: true }));
    try {
      const data = await api.getBarFrooshBody(user.dbName, orderNum, 18);
      setSupervisorOrderItems(prev => ({ ...prev, [orderNum]: data || [] }));
    } catch (err) {
      console.error(err);
    } finally {
      setSupervisorItemsLoading(prev => ({ ...prev, [orderNum]: false }));
    }
  };

  const handleConfirmSupervisorOrder = async (order, taeed) => {
    const actionText = taeed === 1 ? 'تایید' : 'عدم تایید';
    if (!window.confirm(`آیا از ${actionText} سفارش شماره ${order.num_a} مطمئن هستید؟`)) return;
    
    setSupervisorLoading(true);
    try {
      const dateTaeed = moment().format('jYYYY/jMM/jDD');
      const description = order.description || '';
      await api.confirmOrder(user.dbName, user.code, order.num_a, taeed, dateTaeed, description);
      alert(`عملیات ${actionText} با موفقیت انجام شد.`);
      handleFetchSupervisorOrders();
    } catch (err) {
      console.error(err);
      alert('خطا در انجام عملیات تایید/رد سفارش.');
    } finally {
      setSupervisorLoading(false);
    }
  };

  const handleUpdateSupervisorDescription = async (order) => {
    setSupervisorLoading(true);
    try {
      const description = order.description || '';
      await api.edidDescriptionOrder(user.dbName, user.code, order.num_a, description);
      alert('ویرایش توضیحات با موفقیت انجام شد.');
      handleFetchSupervisorOrders();
    } catch (err) {
      console.error(err);
      alert('خطا در ثبت توضیحات جدید.');
    } finally {
      setSupervisorLoading(false);
    }
  };

  const handleSupervisorDescriptionChange = (orderNum, value) => {
    setSupervisorOrders(prev => prev.map(o => o.num_a === orderNum ? { ...o, description: value } : o));
  };

  const toggleSupervisorOrderExpanded = (orderNum) => {
    setExpandedSupervisorOrders(prev => {
      const isExpanded = prev.includes(orderNum);
      if (isExpanded) {
        return prev.filter(num => num !== orderNum);
      } else {
        handleFetchSupervisorOrderItems(orderNum);
        return [...prev, orderNum];
      }
    });
  };

  const filteredSupervisorOrders = React.useMemo(() => {
    let list = [...supervisorOrders];
    
    if (supervisorSearchQuery.trim() !== '') {
      const q = toEnglishDigits(supervisorSearchQuery.trim()).toLowerCase();
      list = list.filter(o => 
        (o.title?.toLowerCase() || '').includes(q) ||
        (o.title_bazaryab?.toLowerCase() || '').includes(q) ||
        (toEnglishDigits(o.num_a)?.toLowerCase() || '').includes(q) ||
        (o.date_insert?.toLowerCase() || '').includes(q)
      );
    }

    if (supervisorSortBy === 'customer-asc') {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'fa'));
    } else if (supervisorSortBy === 'customer-desc') {
      list.sort((a, b) => (b.title || '').localeCompare(a.title || '', 'fa'));
    } else if (supervisorSortBy === 'marketer-asc') {
      list.sort((a, b) => (a.title_bazaryab || '').localeCompare(b.title_bazaryab || '', 'fa'));
    } else if (supervisorSortBy === 'marketer-desc') {
      list.sort((a, b) => (b.title_bazaryab || '').localeCompare(a.title_bazaryab || '', 'fa'));
    } else if (supervisorSortBy === 'num-asc') {
      list.sort((a, b) => a.num_a - b.num_a);
    } else if (supervisorSortBy === 'num-desc') {
      list.sort((a, b) => b.num_a - a.num_a);
    } else if (supervisorSortBy === 'date-asc') {
      list.sort((a, b) => (a.date_insert || '').localeCompare(b.date_insert || '', 'fa'));
    } else if (supervisorSortBy === 'date-desc') {
      list.sort((a, b) => (b.date_insert || '').localeCompare(a.date_insert || '', 'fa'));
    }

    return list;
  }, [supervisorOrders, supervisorSearchQuery, supervisorSortBy]);


  // === منطق و توابع تایید مدیر فروش ===
  const handleFetchManagerOrders = async () => {
    setManagerLoading(true);
    setManagerError(null);
    try {
      const data = await api.getOrderSarparast(user.dbName, user.code);
      const filtered = (data || []).filter(x => x.taeedModirFroosh === 0);
      setManagerOrders(filtered);
    } catch (err) {
      console.error(err);
      setManagerError('خطا در دریافت لیست سفارشات مدیر فروش از سرور.');
    } finally {
      setManagerLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'manager-approval') {
      handleFetchManagerOrders();
    }
  }, [activeReport]);

  const handleFetchManagerOrderItems = async (orderNum) => {
    if (managerOrderItems[orderNum]) return;
    
    setManagerItemsLoading(prev => ({ ...prev, [orderNum]: true }));
    try {
      const data = await api.getBarFrooshBody(user.dbName, orderNum, 18);
      setManagerOrderItems(prev => ({ ...prev, [orderNum]: data || [] }));
    } catch (err) {
      console.error(err);
    } finally {
      setManagerItemsLoading(prev => ({ ...prev, [orderNum]: false }));
    }
  };

  const handleConfirmManagerOrder = async (order, taeed) => {
    const actionText = taeed === 1 ? 'تایید' : 'عدم تایید';
    if (!window.confirm(`آیا از ${actionText} سفارش شماره ${order.num_a} مطمئن هستید؟`)) return;
    
    setManagerLoading(true);
    try {
      const dateTaeed = moment().format('jYYYY/jMM/jDD');
      const description = order.description || '';
      await api.confirmOrderSarparast(
        user.dbName, 
        user.code, 
        order.num_a, 
        order.taeedSarparast, 
        dateTaeed, 
        taeed, 
        description
      );
      alert(`عملیات ${actionText} با موفقیت انجام شد.`);
      handleFetchManagerOrders();
    } catch (err) {
      console.error(err);
      alert('خطا در انجام عملیات تایید/رد سفارش.');
    } finally {
      setManagerLoading(false);
    }
  };

  const handleUpdateManagerDescription = async (order) => {
    setManagerLoading(true);
    try {
      const description = order.description || '';
      await api.edidDescriptionOrder(user.dbName, user.code, order.num_a, description);
      alert('ویرایش توضیحات با موفقیت انجام شد.');
      handleFetchManagerOrders();
    } catch (err) {
      console.error(err);
      alert('خطا در ثبت توضیحات جدید.');
    } finally {
      setManagerLoading(false);
    }
  };

  const handleManagerDescriptionChange = (orderNum, value) => {
    setManagerOrders(prev => prev.map(o => o.num_a === orderNum ? { ...o, description: value } : o));
  };

  const toggleManagerOrderExpanded = (orderNum) => {
    setExpandedManagerOrders(prev => {
      const isExpanded = prev.includes(orderNum);
      if (isExpanded) {
        return prev.filter(num => num !== orderNum);
      } else {
        handleFetchManagerOrderItems(orderNum);
        return [...prev, orderNum];
      }
    });
  };

  const filteredManagerOrders = React.useMemo(() => {
    let list = [...managerOrders];
    
    if (managerSearchQuery.trim() !== '') {
      const q = toEnglishDigits(managerSearchQuery.trim()).toLowerCase();
      list = list.filter(o => 
        (o.title?.toLowerCase() || '').includes(q) ||
        (o.title_bazaryab?.toLowerCase() || '').includes(q) ||
        (toEnglishDigits(o.num_a)?.toLowerCase() || '').includes(q) ||
        (o.date_insert?.toLowerCase() || '').includes(q)
      );
    }

    if (managerSortBy === 'customer-asc') {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'fa'));
    } else if (managerSortBy === 'customer-desc') {
      list.sort((a, b) => (b.title || '').localeCompare(a.title || '', 'fa'));
    } else if (managerSortBy === 'marketer-asc') {
      list.sort((a, b) => (a.title_bazaryab || '').localeCompare(b.title_bazaryab || '', 'fa'));
    } else if (managerSortBy === 'marketer-desc') {
      list.sort((a, b) => (b.title_bazaryab || '').localeCompare(a.title_bazaryab || '', 'fa'));
    } else if (managerSortBy === 'num-asc') {
      list.sort((a, b) => a.num_a - b.num_a);
    } else if (managerSortBy === 'num-desc') {
      list.sort((a, b) => b.num_a - a.num_a);
    } else if (managerSortBy === 'date-asc') {
      list.sort((a, b) => (a.date_insert || '').localeCompare(b.date_insert || '', 'fa'));
    } else if (managerSortBy === 'date-desc') {
      list.sort((a, b) => (b.date_insert || '').localeCompare(a.date_insert || '', 'fa'));
    }

    return list;
  }, [managerOrders, managerSearchQuery, managerSortBy]);


  // === منطق و توابع اعلامیه چک برگشتی ===
  const handleFetchCheques = async () => {
    setChequesLoading(true);
    setChequesError(null);
    try {
      const data = await api.getElamieCheckBargashti(user.dbName, user.code);
      setChequesData(data || []);
    } catch (err) {
      console.error(err);
      setChequesError('خطا در دریافت لیست چک‌های برگشتی از سرور.');
    } finally {
      setChequesLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'returned-cheques') {
      handleFetchCheques();
    }
  }, [activeReport]);

  const filteredCheques = React.useMemo(() => {
    let list = [...chequesData];

    if (returnedChequesSearchQuery.trim() !== '') {
      const q = toEnglishDigits(returnedChequesSearchQuery.trim()).toLowerCase();
      list = list.filter(c => 
        (c.title?.toLowerCase() || '').includes(q) ||
        (toEnglishDigits(c.code_Tafzili)?.toLowerCase() || '').includes(q) ||
        (toEnglishDigits(c.shomare_Check)?.toLowerCase() || '').includes(q)
      );
    }

    if (chequesSortBy === 'customer-asc') {
      list.sort((a, b) => (a.title || '').localeCompare(b.title || '', 'fa'));
    } else if (chequesSortBy === 'customer-desc') {
      list.sort((a, b) => (b.title || '').localeCompare(a.title || '', 'fa'));
    } else if (chequesSortBy === 'code-asc') {
      list.sort((a, b) => (a.code_Tafzili || '').localeCompare(b.code_Tafzili || '', 'fa'));
    } else if (chequesSortBy === 'code-desc') {
      list.sort((a, b) => (b.code_Tafzili || '').localeCompare(a.code_Tafzili || '', 'fa'));
    }

    return list;
  }, [chequesData, returnedChequesSearchQuery, chequesSortBy]);


  // === منطق و توابع لیست قیمت ===
  const handleFetchDafater = async () => {
    try {
      const data = await api.getDafater(user.dbName);
      const formatted = (data || []).map(item => ({
        value: item.id,
        label: item.title
      }));
      setDafater(formatted);
      if (formatted.length > 0) {
        setSelectedDaftarId(formatted[0].value);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFetchPriceList = async (id) => {
    const targetId = id || selectedDaftarId;
    if (!targetId) return;

    setPriceListLoading(true);
    setPriceListError(null);
    try {
      const data = await api.getListGheymat(user.dbName, targetId);
      setPriceListData(data || []);
    } catch (err) {
      console.error(err);
      setPriceListError('خطا در دریافت لیست قیمت از سرور.');
    } finally {
      setPriceListLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'price-list') {
      handleFetchDafater();
    }
  }, [activeReport]);

  useEffect(() => {
    if (activeReport === 'price-list' && selectedDaftarId) {
      handleFetchPriceList(selectedDaftarId);
    }
  }, [selectedDaftarId, activeReport]);

  // --- متدهای دریافت لیست ویزیتورها و مسیر حرکت ---
  const handleFetchRouteVisitorList = async () => {
    try {
      const data = await api.getListVisitor(user.dbName, user.code);
      const list = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
      const formatted = list.map(item => ({
        value: item.visitorCode || item.codeVisitor || item.code,
        label: item.visitorName || item.name || item.title
      }));
      setRouteVisitorList(formatted);
      if (formatted.length > 0) {
        setSelectedRouteVisitorId(formatted[0].value);
      }
    } catch (err) {
      console.error('Error fetching route visitor list:', err);
    }
  };

  const handleFetchVisitorRoute = async (visitorId, date) => {
    const targetVisitor = visitorId || selectedRouteVisitorId;
    const targetDate = date || routeDate;
    if (!targetVisitor) return;

    setRouteLoading(true);
    setRouteError(null);
    try {
      // دریافت هم‌زمان مسیر GPS و لیست مشتریان بازدیدشده
      const [data, visitsData] = await Promise.all([
        api.getVisitorRoute(user.dbName, targetVisitor, targetDate, '2'),
        api.getVisitorRouteVisits(user.dbName, targetVisitor, targetDate).catch(e => {
          console.warn('Could not fetch visitor route visits:', e);
          return [];
        })
      ]);

      // ذخیره لیست مشتریان بازدیدشده
      setVisitorRouteVisits(visitsData || []);

      if (data && data.length > 0) {
        const points = data.map(item => ({
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          time: item.tm
        })).filter(p => !isNaN(p.lat) && !isNaN(p.lon));

        setVisitorRoutePoints(points);

        const first = data[0];
        setVisitorRouteStats({
          countOrder: first.countOrder || 0,
          countNotOrder: first.countNotOrder || 0,
          countVisit: first.countVisit || 0,
          sumTotalPrice: first.sumTotalPrice || 0,
          avgPriceOrder: first.avgPriceOrder || 0
        });
      } else {
        setVisitorRoutePoints([]);
        setVisitorRouteStats({
          countOrder: 0,
          countNotOrder: 0,
          countVisit: 0,
          sumTotalPrice: 0,
          avgPriceOrder: 0
        });
      }
    } catch (err) {
      console.error('Error fetching visitor route:', err);
      setRouteError('خطا در دریافت اطلاعات مسیر بازاریاب.');
    } finally {
      setRouteLoading(false);
    }
  };

  useEffect(() => {
    if (activeReport === 'visitor-route') {
      handleFetchRouteVisitorList();
    }
  }, [activeReport]);

  useEffect(() => {
    if (activeReport === 'visitor-route' && selectedRouteVisitorId) {
      handleFetchVisitorRoute(selectedRouteVisitorId, routeDate);
    }
  }, [activeReport, selectedRouteVisitorId, routeDate]);

  useEffect(() => {
    const getImgUrl = async () => {
      const baseUrl = await getSetting('urlServer', '');
      if (baseUrl) {
        const imgUrl = baseUrl.replace(/\/api\/?$/i, '/img/product/');
        setUrlProductImage(imgUrl);
      }
    };
    getImgUrl();
  }, []);

  const filteredPriceList = React.useMemo(() => {
    let list = [...priceListData];

    if (priceListSearchQuery.trim() !== '') {
      const q = toEnglishDigits(priceListSearchQuery.trim()).toLowerCase();
      list = list.filter(p => 
        (p.name_product?.toLowerCase() || '').includes(q) ||
        (toEnglishDigits(p.code_product)?.toLowerCase() || '').includes(q)
      );
    }

    return list;
  }, [priceListData, priceListSearchQuery]);

  // بروزرسانی داینامیک عنوان هدر با تغییر تب‌ها یا مشتری انتخابی
  useEffect(() => {
    if (!onUpdateTitle) return;

    if (activeReport === 'inventory') {
      onUpdateTitle('📦 موجودی کالا');
    } else if (activeReport === 'performance') {
      onUpdateTitle('🏆 عملکرد روزانه');
    } else if (activeReport === 'cardex') {
      onUpdateTitle('🗂️ کارتکس کالا');
    } else if (activeReport === 'visitor-sales') {
      onUpdateTitle('📊 گزارش فروش بازاریاب');
    } else if (activeReport === 'customer-factors') {
      if (selectedFactorItem) {
        onUpdateTitle(`📋 فاکتور شماره ${selectedFactorItem.num}`);
      } else {
        onUpdateTitle('🧾 فاکتورهای مشتری');
      }
    } else if (activeReport === 'sales-returns') {
      if (selectedReturnItem) {
        onUpdateTitle(`📋 مرجوعی شماره ${selectedReturnItem.num}`);
      } else {
        onUpdateTitle('↩️ برگشت از فروش (مرجوعی‌ها)');
      }
    } else if (activeReport === 'unconfirmed-cheques') {
      onUpdateTitle('🟣 چک‌های تایید نشده صیاد (بنفش)');
    } else if (activeReport === 'customer-balance') {
      if (selectedFactor) {
        onUpdateTitle(`📋 فاکتور فروش شماره ${selectedFactor.num}`);
      } else if (selectedMandeCustomer) {
        onUpdateTitle(`📋 صورت‌حساب ${selectedMandeCustomer.title}`);
      } else {
        const reportMode = sessionStorage.getItem('report_mode');
        if (reportMode === 'invoice') {
          onUpdateTitle('📋 صورت‌حساب مشتریان');
        } else {
          onUpdateTitle('📊 مانده حساب مشتریان');
        }
      }
    } else if (activeReport === 'order-reports') {
      onUpdateTitle('📋 گزارش سفارشات سرور');
    } else if (activeReport === 'supervisor-approval') {
      onUpdateTitle('👮 تایید سرپرست');
    } else if (activeReport === 'manager-approval') {
      onUpdateTitle('👑 تایید مدیر فروش');
    } else if (activeReport === 'returned-cheques') {
      onUpdateTitle('💔 اعلامیه چک برگشتی');
    } else if (activeReport === 'price-list') {
      onUpdateTitle('🏷️ لیست قیمت کالاها');
    } else if (activeReport === 'visitor-route') {
      onUpdateTitle('🗺️ نقشه و مسیر بازاریاب');
    }
  }, [activeReport, selectedMandeCustomer, selectedFactor, selectedFactorItem, onUpdateTitle]);

  // لود خودکار صورت‌حساب اگر مشتری از قبل انتخاب شده باشد
  useEffect(() => {
    const preSelected = sessionStorage.getItem('pre_selected_customer');
    if (preSelected && activeReport === 'customer-balance') {
      try {
        const custObj = JSON.parse(preSelected);
        handleFetchInvoice(custObj);
        sessionStorage.removeItem('pre_selected_customer');
      } catch (e) {
        console.error(e);
      }
    }
  }, [activeReport]);

  // مدیریت دکمه بازگشت سراسری در هدر برای تب‌ها و زیرصفحه‌ها
  useEffect(() => {
    if (!setCustomBackHandler) return;

    if (activeReport === 'customer-factors') {
      if (selectedFactorItem) {
        setCustomBackHandler(() => () => {
          setSelectedFactorItem(null);
        });
      } else {
        setCustomBackHandler(null);
      }
    } else if (activeReport === 'cardex') {
      setCustomBackHandler(() => () => {
        setActiveReport('inventory');
      });
    } else if (activeReport === 'sales-returns') {
      if (selectedReturnItem) {
        setCustomBackHandler(() => () => {
          setSelectedReturnItem(null);
        });
      } else {
        setCustomBackHandler(null);
      }
    } else if (activeReport === 'customer-balance') {
      if (selectedFactor) {
        setCustomBackHandler(() => () => {
          setSelectedFactor(null);
        });
      } else if (selectedMandeCustomer) {
        setCustomBackHandler(() => () => {
          const cameFromCustomers = sessionStorage.getItem('came_from_customers') === 'true';
          if (cameFromCustomers) {
            sessionStorage.removeItem('came_from_customers');
            onNavigate('customers');
          } else {
            setSelectedMandeCustomer(null);
          }
        });
      } else {
        setCustomBackHandler(null);
      }
    } else {
      setCustomBackHandler(null);
    }

    return () => {
      setCustomBackHandler(null);
    };
  }, [activeReport, selectedMandeCustomer, selectedFactor, selectedFactorItem, setCustomBackHandler, onNavigate]);
  const mandeSentinelRef = React.useRef(null);

  useEffect(() => {
    if (!mandeSentinelRef.current) return;
    
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) {
        setVisibleMandeCount(prev => prev + 50);
      }
    }, { rootMargin: '200px' });
    
    const currentSentinel = mandeSentinelRef.current;
    observer.observe(currentSentinel);
    
    return () => {
      observer.unobserve(currentSentinel);
    };
  }, [filteredMandeData.length, visibleMandeCount]);
  const getOnlineStock = (productCode) => {
    if (!inventoryData || inventoryData.length === 0) return null;
    const match = inventoryData.find(item => {
      const itemCode = item.code_product || item.codeProduct || item.Code_product || item.CodeProduct || item.codeKala || item.code_kala || item.productCode || item.code || item.product_code;
      return itemCode && itemCode.toString() === productCode.toString();
    });
    if (!match) return 0;
    return match.madneQuantity !== undefined ? match.madneQuantity
         : match.MadneQuantity !== undefined ? match.MadneQuantity
         : match.mandeQuantity !== undefined ? match.mandeQuantity
         : match.MandeQuantity !== undefined ? match.MandeQuantity
         : match.mandeMeghdar !== undefined ? match.mandeMeghdar
         : match.MandeMeghdar !== undefined ? match.MandeMeghdar
         : match.mojodi !== undefined ? match.mojodi
         : match.mande !== undefined ? match.mande
         : match.remaining !== undefined ? match.remaining
         : match.qty !== undefined ? match.qty
         : match.stock !== undefined ? match.stock
         : 0;
  };

  return (
    <div className="fade-in" style={{ height: '100%', display: 'flex', flexDirection: 'column', width: '100%', minWidth: 0, maxWidth: '100%', overflow: 'hidden' }}>
      <style>{`
        /* Reports styling improvements */
        .reports-filter-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 14px;
          margin-bottom: 10px;
          box-shadow: var(--shadow-sm);
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .reports-filter-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .mande-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 16px;
          padding: 14px 14px 14px 32px;
          margin-bottom: 10px !important;
          cursor: pointer;
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
          position: relative;
          overflow: hidden;
          flex-shrink: 0;
          min-height: 80px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .mande-card:hover {
          transform: translateY(-3px) scale(1.005);
          box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
          border-color: var(--primary);
        }

        .mande-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .mande-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, var(--bg-tertiary), var(--bg-primary));
          color: var(--primary);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 14px;
          font-weight: 700;
          border: 1px solid var(--border-color);
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.06);
          flex-shrink: 0;
        }

        .mande-customer-name {
          font-size: 13.5px;
          font-weight: 800;
          color: var(--text-primary);
          margin: 0;
          line-height: 1.2;
        }

        .mande-customer-code {
          font-size: 10px;
          color: var(--text-muted);
          font-family: monospace;
          margin-top: 2px;
        }

        .mande-card-body {
          display: flex;
          flex-direction: column;
          gap: 6px;
          font-size: 11px;
          color: var(--text-secondary);
          margin-bottom: 10px;
        }

        .mande-card-info-item {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .mande-card-info-item svg {
          color: var(--text-muted);
          flex-shrink: 0;
        }

        .mande-address-text {
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          max-width: 250px;
        }

        .mande-badge-container {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 12px;
          border-radius: 12px;
          font-size: 11px;
          transition: background-color var(--transition-fast);
        }

        .mande-badge-container.status-good {
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.05), rgba(16, 185, 129, 0.12));
          border: 1px solid rgba(16, 185, 129, 0.2);
        }

        .mande-badge-container.status-bad {
          background: linear-gradient(135deg, rgba(239, 68, 68, 0.05), rgba(239, 68, 68, 0.12));
          border: 1px solid rgba(239, 68, 68, 0.2);
        }

        .mande-badge-container.status-neutral {
          background: linear-gradient(135deg, var(--bg-primary), var(--bg-tertiary));
          border: 1px solid var(--border-color);
        }

        .mande-amount {
          font-size: 14px;
          font-weight: 900;
          font-family: monospace;
        }

        .mande-amount.status-good {
          color: #10b981;
        }

        .mande-amount.status-bad {
          color: #ef4444;
        }

        .mande-amount.status-neutral {
          color: var(--text-primary);
        }

        .mande-status-label {
          font-size: 9.5px;
          font-weight: 800;
          padding: 3px 8px;
          border-radius: 8px;
          letter-spacing: 0.3px;
        }

        .mande-status-label.status-good {
          background-color: rgba(16, 185, 129, 0.15);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.25);
        }

        .mande-status-label.status-bad {
          background-color: rgba(239, 68, 68, 0.15);
          color: #ef4444;
          border: 1px solid rgba(239, 68, 68, 0.25);
        }

        .mande-status-label.status-neutral {
          background-color: var(--bg-tertiary);
          color: var(--text-secondary);
          border: 1px solid var(--border-color);
        }

        /* Statement Ledger styles & Timeline */
        .ledger-timeline-container {
          position: relative;
          padding-right: 20px;
          margin-right: 8px;
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .ledger-timeline-container::before {
          content: '';
          position: absolute;
          top: 12px;
          bottom: 12px;
          right: 0;
          width: 2px;
          background: linear-gradient(to bottom, var(--border-color) 0%, rgba(255, 255, 255, 0.05) 100%);
          border-radius: 1px;
        }

        .ledger-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          padding: 12px 14px;
          margin-bottom: 0 !important;
          box-shadow: var(--shadow-sm);
          transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
        }

        .ledger-card::before {
          content: '';
          position: absolute;
          top: 18px;
          right: -24px;
          width: 10px;
          height: 10px;
          border-radius: 50%;
          background: var(--bg-secondary);
          border: 2px solid var(--border-color);
          z-index: 2;
          transition: all 0.2s ease;
        }

        .ledger-card.debit-node::before {
          border-color: #10b981;
          box-shadow: 0 0 6px rgba(16, 185, 129, 0.4);
        }

        .ledger-card.credit-node::before {
          border-color: #ef4444;
          box-shadow: 0 0 6px rgba(239, 68, 68, 0.4);
        }

        .ledger-card:hover {
          transform: translateX(-3px);
          border-color: var(--primary);
          box-shadow: var(--shadow-md);
        }

        .ledger-card:hover::before {
          transform: scale(1.35);
        }

        .ledger-card.is-factor {
          cursor: pointer;
        }

        .ledger-card.is-factor:hover {
          border-color: var(--warning);
        }

        .ledger-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .ledger-title {
          font-size: 12.5px;
          font-weight: 700;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .ledger-type-icon {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          flex-shrink: 0;
        }

        .ledger-type-icon.debit {
          background-color: rgba(16, 185, 129, 0.12);
          color: #10b981;
        }

        .ledger-type-icon.credit {
          background-color: rgba(239, 68, 68, 0.12);
          color: #ef4444;
        }

        .ledger-view-items-btn {
          font-size: 10px;
          color: var(--warning);
          background-color: rgba(245, 158, 11, 0.08);
          border: 1px solid rgba(245, 158, 11, 0.2);
          border-radius: 8px;
          padding: 4px 8px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          transition: all 0.2s ease;
        }

        .ledger-view-items-btn:hover {
          background-color: var(--warning);
          color: #000;
          border-color: var(--warning);
          box-shadow: 0 0 8px rgba(245, 158, 11, 0.3);
        }

        .ledger-meta {
          display: flex;
          justify-content: space-between;
          font-size: 10.5px;
          color: var(--text-secondary);
          margin-bottom: 8px;
          border-bottom: 1px dashed var(--border-color);
          padding-bottom: 8px;
        }

        .ledger-amount-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 6px 10px;
          border-radius: 8px;
          font-size: 11px;
          background-color: var(--bg-primary);
        }

        .ledger-amount-label {
          color: var(--text-muted);
          font-size: 10px;
        }

        .ledger-amount-val {
          font-size: 12.5px;
          font-weight: 800;
          font-family: monospace;
        }

        /* Responsive fixes for screens under 410px wide */
        @media (max-width: 410px) {
          .reports-filter-row {
            flex-direction: column;
            align-items: stretch;
            gap: 8px;
          }
          .reports-filter-row > div {
            width: 100%;
            justify-content: space-between;
          }
          .reports-filter-row select {
            width: 100% !important;
            max-width: 100%;
          }
          .mande-card {
            padding: 12px 12px 12px 24px !important; /* Less left padding to prevent overflow */
            margin-left: 15px !important; /* Prevent scrollbar overlap on left in RTL */
          }
          .inventory-grid-container .card {
            margin-left: 15px !important; /* Prevent scrollbar overlap on left in RTL */
          }
          .mande-badge-container {
            flex-direction: column;
            align-items: stretch;
            gap: 6px;
          }
          .mande-badge-container > div {
            display: flex;
            justify-content: space-between;
            width: 100%;
          }
          .mande-address-text {
            max-width: 160px;
          }
        }
      `}</style>


      {/* ۱. لیست انتخاب سریع کالا جهت نمایش کارتکس */}
      {activeReport === 'inventory' && (
        <>
          <div className="list-search-container" style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', maxWidth: '100%', boxSizing: 'border-box' }}>
            <div style={{ display: 'flex', gap: '8px', width: '100%', minWidth: 0 }}>
              <select 
                className="input-field" 
                value={selectedInventoryStore} 
                onChange={(e) => setSelectedInventoryStore(e.target.value)}
                style={{ flex: 1, padding: '8px', fontSize: '12.5px', height: '38px', backgroundColor: 'var(--bg-secondary)', border: '1.5px solid var(--border-color)', borderRadius: 'var(--radius-sm)', minWidth: 0, maxWidth: '100%' }}
              >
                <option value="">انتخاب انبار...</option>
                {inventoryStores?.map(store => (
                  <option key={store.code_store || store.value} value={store.code_store || store.value}>
                    {store.name_store || store.label}
                  </option>
                ))}
              </select>
              
              <button
                onClick={() => handleFetchInventory(selectedInventoryStore)}
                disabled={inventoryLoading}
                className="btn btn-outline"
                style={{ height: '38px', padding: '0 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-secondary)', border: '1.5px solid var(--border-color)', flexShrink: 0 }}
                title="بروزرسانی موجودی"
              >
                {inventoryLoading ? '⏳' : '🔄'}
              </button>
            </div>

            <div className="search-input-wrapper" style={{ margin: 0, width: '100%', minWidth: 0 }}>
              <input
                type="text"
                className="input-field search-input"
                placeholder="جستجوی کالا بر اساس نام یا کد کالا..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ height: '42px', margin: 0 }}
              />
              <span className="search-icon">🔍</span>
            </div>
          </div>

          <div className="inventory-grid-container" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px', flex: 1, overflowY: 'auto', overflowX: 'hidden', alignContent: 'start', padding: '8px 8px 8px 14px', maxWidth: '100%' }}>
            {filteredQuickProducts?.length === 0 ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '13px' }}>
                کالایی یافت نشد.
              </div>
            ) : (
              filteredQuickProducts?.map((item) => {
                const onlineStock = getOnlineStock(item.productCode);
                const displayStock = onlineStock !== null ? onlineStock : (item.remaining ?? 0);
                return (
                  <div 
                    key={item.Id} 
                    className="card clickable-card" 
                    onClick={() => {
                    // قرار دادن انبار پیش‌فرض در صورت خالی بودن
                    if (!selectedStore) {
                      const loadDefaultStore = async () => {
                        const list = await getSetting('stores_list', []);
                        if (list.length > 0) {
                          setSelectedStore(list[0].code_store || list[0].value || '');
                        }
                      };
                      loadDefaultStore();
                    }
                    setSelectedProductCode(item.productCode.toString());
                    setActiveReport('cardex');
                  }}
                  style={{ margin: 0, padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px', borderRadius: '10px', cursor: 'pointer', transition: 'transform 0.15s ease' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', lineHeight: '1.4', flex: 1, textAlign: 'right' }}>
                      {item.productName}
                    </h4>
                    <span style={{ 
                      color: 'var(--primary)', 
                      fontSize: '11px', 
                      fontFamily: 'monospace', 
                      backgroundColor: 'var(--primary-glow)',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      border: '1px solid var(--primary-glow)',
                      marginRight: '8px'
                    }}>
                      {item.productCode}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '6px', marginTop: '4px' }}>
                    <div>
                      <span>واحد: {item.unitName || 'عدد'}</span>
                      <span style={{ marginRight: '10px' }}>موجودی: <strong style={{ color: (displayStock || 0) <= 0 ? 'var(--text-danger)' : '#10b981' }}>{displayStock}</strong></span>
                    </div>
                    <span style={{ color: 'var(--secondary)', fontWeight: '600', fontSize: '11px' }}>📊 مشاهده گردش کالا (کارتکس)</span>
                  </div>
                </div>
                );
              })
            )}
          </div>
        </>
      )}

      {/* ۲. گزارش عملکرد روزانه ویزیتور (آنلاین) */}
      {activeReport === 'performance' && (
        <>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>
            
            {/* پنل فیلترها (collapsible) */}
            {isPerformanceFilterCollapsed ? (
              <div
                onClick={() => setIsPerformanceFilterCollapsed(false)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  margin: 0,
                  cursor: 'pointer',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRight: '4px solid var(--primary)',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: 'var(--shadow-sm)',
                  flexShrink: 0
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: 'var(--text-primary)' }}>
                  <span>📅</span>
                  <strong>
                    بازه گزارش: از {performanceFromDate} تا {performanceToDate}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPerformanceFilterCollapsed(false);
                  }}
                  className="btn btn-outline"
                  style={{ padding: '4px 10px', fontSize: '11px', height: '28px', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  ✏️ تغییر فیلتر
                </button>
              </div>
            ) : (
              <div className="card" style={{ padding: '14px', margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', flexShrink: 0, position: 'relative', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🔍 فیلتر عملکرد بازاریابان</span>
                  <button
                    type="button"
                    onClick={() => setIsPerformanceFilterCollapsed(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--primary)',
                      fontSize: '11.5px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '2px'
                    }}
                  >
                    🔼 بستن فیلتر
                  </button>
                </div>

                {/* انتخاب تاریخ */}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <JalaliDatePicker
                    label="از تاریخ"
                    value={performanceFromDate}
                    onChange={setPerformanceFromDate}
                    align="right"
                  />
                  <JalaliDatePicker
                    label="تا تاریخ"
                    value={performanceToDate}
                    onChange={setPerformanceToDate}
                    align="left"
                  />
                </div>

                {/* دکمه اعمال فیلتر */}
                <button
                  type="button"
                  onClick={() => {
                    handleFetchPerformanceReport();
                    setIsPerformanceFilterCollapsed(true);
                  }}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '10px', fontSize: '13px', fontWeight: 'bold', height: '40px', marginTop: '4px' }}
                >
                  نمایش گزارش
                </button>
              </div>
            )}

            {/* کادر جستجو در لیست نتایج */}
            <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🏆 خلاصه فعالیت‌های بازاریابان</div>
                  <button
                    onClick={() => handleFetchPerformanceReport()}
                    disabled={performanceLoading}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', padding: '2px', display: 'flex', alignItems: 'center' }}
                    title="بروزرسانی لیست"
                  >
                    🔄
                  </button>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {filteredGroupedPerformanceData.length > 0 ? `${filteredGroupedPerformanceData.length} بازاریاب` : ''}
                </span>
              </div>

              <div className="search-input-wrapper">
                <input
                  type="text"
                  className="input-field search-input"
                  placeholder="جستجو بر اساس بازاریاب، مشتری، علت..."
                  value={performanceSearchQuery}
                  onChange={(e) => setPerformanceSearchQuery(e.target.value)}
                  style={{ fontSize: '12px', padding: '8px 32px 8px 8px' }}
                />
                <span className="search-icon">🔍</span>
              </div>
            </div>

            {/* لیست نتایج */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px', scrollbarGutter: 'stable' }}>
              {performanceLoading ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  🔄 در حال دریافت گزارش عملکرد از سرور...
                </div>
              ) : performanceError ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                  <div>⚠️ {performanceError}</div>
                  <button onClick={() => handleFetchPerformanceReport()} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                </div>
              ) : filteredGroupedPerformanceData.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>اطلاعاتی یافت نشد.</div>
              ) : (
                filteredGroupedPerformanceData.map((visitor, idx) => {
                  const isExpanded = expandedVisitorCodes.includes(visitor.visitorCode);
                  return (
                    <div
                      key={idx}
                      className="card"
                      style={{
                        margin: 0,
                        padding: '12px',
                        borderRight: '4px solid var(--primary)',
                        backgroundColor: 'var(--bg-secondary)',
                        boxShadow: 'var(--shadow-sm)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px'
                      }}
                    >
                      {/* هدر کارت: نام بازاریاب */}
                      <div 
                        onClick={() => toggleVisitorExpanded(visitor.visitorCode)}
                        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer', userSelect: 'none' }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '13.5px', fontWeight: 'bold', color: 'var(--text-primary)' }}>{visitor.visitorName}</span>
                          <span style={{ fontSize: '10.5px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>({visitor.visitorCode})</span>
                        </div>
                        <span style={{ fontSize: '12px', color: 'var(--primary)', transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                          ▼
                        </span>
                      </div>

                      {/* خلاصه مقادیر بازاریاب (بج‌های کوچک) */}
                      {visitor.summary && (
                        <div style={{ 
                          display: 'flex', 
                          gap: '6px', 
                          flexWrap: 'wrap', 
                          fontSize: '10px', 
                          borderTop: '1px solid var(--border-color)', 
                          paddingTop: '8px', 
                          marginTop: '2px' 
                        }}>
                          <span style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-secondary)', padding: '3px 8px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                            🛍️ سفارشات: <strong style={{ color: 'var(--text-primary)' }}>{visitor.summary.countOrder}</strong>
                          </span>
                          <span style={{ backgroundColor: 'var(--bg-primary)', color: 'var(--text-secondary)', padding: '3px 8px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                            ❌ عدم سفارش: <strong style={{ color: 'var(--text-primary)' }}>{visitor.summary.co}</strong>
                          </span>
                          <span style={{ backgroundColor: 'var(--primary-glow)', color: 'var(--primary)', padding: '3px 8px', borderRadius: '12px', border: '1px solid var(--primary-glow)', fontWeight: 'bold' }}>
                            💰 مبالغ: {visitor.summary.sumPriceGroup?.toLocaleString()} ریال
                          </span>
                        </div>
                      )}

                      {/* لیست کشویی جزئیات ویزیت‌ها */}
                      {isExpanded && (
                        <div 
                          className="fade-in"
                          style={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            gap: '8px', 
                            marginTop: '6px', 
                            borderTop: '1.5px dashed var(--border-color)', 
                            paddingTop: '8px' 
                          }}
                        >
                          {visitor.details.length === 0 ? (
                            <div style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', padding: '10px' }}>
                              ردیف جزئیاتی یافت نشد.
                            </div>
                          ) : (
                            visitor.details.map((detail, dIdx) => {
                              const isNotOrdering = detail.shomare === 'عدم سفارش';
                              return (
                                <div
                                  key={dIdx}
                                  style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '4px',
                                    padding: '8px 10px',
                                    backgroundColor: 'var(--bg-primary)',
                                    borderRadius: '8px',
                                    borderRight: `3px solid ${isNotOrdering ? '#ef4444' : '#10b981'}`,
                                    fontSize: '11.5px'
                                  }}
                                >
                                  {/* ردیف اول: نوع ویزیت، تاریخ/ساعت */}
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 'bold', color: isNotOrdering ? '#ef4444' : '#10b981' }}>
                                      {isNotOrdering ? '❌ عدم سفارش' : `🛍️ سفارش شماره ${detail.shomare}`}
                                    </span>
                                    <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                                      🕒 {detail.insertTime ? `${detail.insertDate} ${detail.insertTime}` : detail.insertDate}
                                    </span>
                                  </div>

                                  {/* نام مشتری */}
                                  <div style={{ color: 'var(--text-primary)' }}>
                                    <strong>مشتری:</strong> {detail.customerName}
                                  </div>

                                  {/* جزئیات اختصاصی سفارش یا عدم سفارش */}
                                  {isNotOrdering ? (
                                    <div style={{ color: '#3b82f6', fontWeight: '500' }}>
                                      <strong>علت عدم سفارش:</strong> {detail.reason}
                                    </div>
                                  ) : (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
                                      <span style={{ color: 'var(--text-secondary)' }}>مبلغ فاکتور:</span>
                                      <strong style={{ color: '#10b981' }}>
                                        {detail.priceKol?.toLocaleString()} ریال
                                      </strong>
                                    </div>
                                  )}

                                </div>
                              );
                            })
                          )}
                        </div>
                      )}

                    </div>
                  );
                })
              )}
            </div>

          </div>
        </>
      )}

      {/* ۳. گزارش کارتکس کالا (آنلاین) */}
      {activeReport === 'cardex' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '12px' }}>
          
          {/* فرم فیلترهای بالای کارتکس کالا */}
          <div className="card" style={{ padding: '12px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select 
                className="input-field" 
                value={selectedStore} 
                onChange={(e) => setSelectedStore(e.target.value)}
                style={{ flex: 1, padding: '8px', fontSize: '12.5px' }}
              >
                <option value="">انتخاب انبار...</option>
                {stores?.map(store => (
                  <option key={store.code_store || store.value} value={store.code_store || store.value}>
                    {store.name_store || store.label}
                  </option>
                ))}
              </select>

              <div 
                onClick={() => {
                  setProductSearchTerm('');
                  setShowProductSearch(true);
                }}
                className="input-field"
                style={{ 
                  flex: 1.5, 
                  padding: '8px 12px', 
                  fontSize: '12.5px', 
                  cursor: 'pointer', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'space-between',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 'var(--radius-sm)',
                  height: '38px',
                  color: selectedProductCode ? 'var(--text-primary)' : 'var(--text-muted)'
                }}
              >
                <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', maxWidth: '85%' }}>
                  {selectedProductCode 
                    ? localProducts?.find(p => p.productCode.toString() === selectedProductCode.toString())?.productName || `کد کالا: ${selectedProductCode}`
                    : '🔍 انتخاب کالا...'}
                </span>
                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>▼</span>
              </div>
            </div>

            <button 
              onClick={handleFetchCardex} 
              disabled={cardexLoading}
              className="btn btn-primary"
              style={{ width: '100%', padding: '10px', fontSize: '13px' }}
            >
              {cardexLoading ? '🔄 در حال بارگیری...' : '📊 نمایش گزارش کارتکس'}
            </button>
          </div>

          {/* لیست خروجی کارتکس */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '8px' }}>
            {cardexLoading ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>🔄 در حال بارگیری اطلاعات از سرور...</div>
            ) : cardexError ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>⚠️ {cardexError}</div>
            ) : cardexData.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>برای مشاهده گزارش، کالا و انبار را انتخاب کرده و دکمه بالا را بزنید.</div>
            ) : (
              cardexData.map((item, idx) => (
                <div key={idx} className="card" style={{ margin: 0, padding: '10px', borderRight: '4px solid var(--warning)', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', borderBottom: '1px solid var(--border-color)', paddingBottom: '4px' }}>
                    <span><strong>ردیف:</strong> {item.radif}</span>
                    <span><strong>تاریخ:</strong> {item.date_Insert}</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px' }}>
                    <span><strong>نوع سند:</strong> {item.noe_Sanad}</span>
                    <span><strong>شماره سند:</strong> {item.num_a}</span>
                  </div>

                  <div style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                    <strong>شرح حساب:</strong> {item.title}
                  </div>

                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr', 
                    gap: '8px', 
                    backgroundColor: 'var(--bg-primary)', 
                    padding: '8px', 
                    borderRadius: '8px', 
                    marginTop: '4px',
                    fontSize: '11px'
                  }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>تعداد وارده: <strong>{item.ted_varede}</strong></span>
                      <span style={{ color: 'var(--text-secondary)' }}>تعداد صادره: <strong>{item.ted_sadere}</strong></span>
                      <span style={{ color: 'var(--warning)', fontWeight: 'bold' }}>مانده تعداد: {item.ted_mande_n}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>مقدار وارده: <strong>{item.meg_varede}</strong></span>
                      <span style={{ color: 'var(--text-secondary)' }}>مقدار صادره: <strong>{item.meg_sadere}</strong></span>
                      <span style={{ color: 'var(--warning)', fontWeight: 'bold' }}>مانده مقدار: {item.meg_Mande_n}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* پاپ‌آپ جستجو و انتخاب کالا در کارتکس */}
          {showProductSearch && (
            <div 
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: 'var(--bg-secondary)',
                zIndex: 1000,
                display: 'flex',
                flexDirection: 'column',
                animation: 'fadeIn 0.2s ease-out'
              }} 
              onClick={() => setShowProductSearch(false)}
            >
              <div 
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  padding: '16px',
                  gap: '12px'
                }} 
                onClick={(e) => e.stopPropagation()}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                  <h3 style={{ fontSize: '15px', fontWeight: 'bold', color: 'var(--text-primary)' }}>🔍 جستجو و انتخاب کالا</h3>
                  <button 
                    onClick={() => setShowProductSearch(false)} 
                    style={{ 
                      background: 'var(--bg-tertiary)', 
                      border: 'none', 
                      fontSize: '16px', 
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    ✕
                  </button>
                </div>
                
                <input 
                  type="text"
                  className="input-field"
                  placeholder="نام یا کد کالا را بنویسید..."
                  value={productSearchTerm}
                  onChange={(e) => setProductSearchTerm(e.target.value)}
                  autoFocus
                  style={{ 
                    padding: '12px 14px', 
                    fontSize: '13.5px',
                    borderRadius: '10px',
                    border: '1.5px solid var(--primary)',
                    margin: 0,
                    width: '100%',
                    boxShadow: '0 0 10px var(--primary-glow)'
                  }}
                />

                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '20px', marginTop: '6px' }}>
                  {localProducts
                    ?.filter(p => 
                      !productSearchTerm || 
                      (p.productName?.toLowerCase() || '').includes(productSearchTerm.toLowerCase()) || 
                      (p.productCode?.toString() || '').includes(productSearchTerm)
                    )
                    .slice(0, 100)
                    .map(p => (
                      <div 
                        key={p.Id} 
                        onClick={() => {
                          setSelectedProductCode(p.productCode);
                          setShowProductSearch(false);
                          setProductSearchTerm('');
                        }}
                        className="card clickable-card"
                        style={{
                          margin: 0,
                          padding: '12px',
                          backgroundColor: 'var(--bg-primary)',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          border: '1px solid var(--border-color)',
                          fontSize: '12.5px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          transition: 'transform 0.1s ease'
                        }}
                      >
                        <span style={{ fontWeight: '500', color: 'var(--text-primary)', textAlign: 'right', flex: 1, paddingLeft: '8px' }}>
                          {p.productName}
                        </span>
                        <span style={{ 
                          color: 'var(--primary)', 
                          fontSize: '11px', 
                          fontFamily: 'monospace', 
                          backgroundColor: 'var(--primary-glow)',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          border: '1px solid var(--primary-glow)'
                        }}>
                          {p.productCode}
                        </span>
                      </div>
                    ))}
                  {localProducts?.filter(p => 
                    !productSearchTerm || 
                    (p.productName?.toLowerCase() || '').includes(productSearchTerm.toLowerCase()) || 
                    (p.productCode?.toString() || '').includes(productSearchTerm)
                  ).length === 0 && (
                    <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>
                      کالایی با این مشخصات یافت نشد.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ۴. گزارش مانده حساب مشتریان (آنلاین) */}
      {activeReport === 'customer-balance' && (
        <>
          {/* ۱. جزئیات فاکتور فروش (Factor Detail View) */}
          {selectedFactor && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '12px' }} className="fade-in">
              {/* هدر فاکتور فروش */}
              <div className="card" style={{ 
                margin: 0, 
                padding: '12px', 
                backgroundColor: 'var(--bg-secondary)', 
                borderRadius: '10px',
                border: '1px solid var(--border-color)',
                borderTop: '4.5px solid var(--warning)',
                display: 'flex',
                flexDirection: 'column',
                gap: '6px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                  <h3 style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)' }}>📋 فاکتور فروش</h3>
                  <button 
                    onClick={() => setSelectedFactor(null)} 
                    className="btn btn-outline" 
                    style={{ padding: '4px 10px', fontSize: '11px', fontWeight: '600' }}
                  >
                    ↩️ بازگشت
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <div><strong>شماره فاکتور:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedFactor.num}</span></div>
                    <div><strong>تاریخ:</strong> {selectedFactor.date_insert}</div>
                  </div>
                  <div><strong>کد مشتری:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedMandeCustomer?.codeTafzil || selectedMandeCustomer?.code_Tafzil || selectedMandeCustomer?.code_tafzil || selectedMandeCustomer?.code_Tafzili || selectedMandeCustomer?.code_tafzili || selectedMandeCustomer?.CodeTafzil || selectedMandeCustomer?.CodeTafzili}</span></div>
                  <div><strong>نام مشتری:</strong> {selectedMandeCustomer?.title}</div>
                  {selectedMandeCustomer?.address && <div><strong>آدرس:</strong> {selectedMandeCustomer.address}</div>}
                  {selectedFactor.description && <div><strong>توضیحات:</strong> {selectedFactor.description}</div>}
                  
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'space-between',
                    backgroundColor: 'rgba(231, 177, 10, 0.08)',
                    borderRadius: '12px',
                    padding: '8px 12px',
                    marginTop: '8px',
                    border: '1px solid var(--warning)'
                  }}>
                    <span style={{ fontWeight: '600', color: 'var(--warning)' }}>مبلغ کل فاکتور:</span>
                    <strong style={{ fontSize: '14px', color: 'var(--warning)' }}>
                      {selectedFactor.totalPrice.toLocaleString()} ریال
                    </strong>
                  </div>
                </div>
              </div>

              {/* اقلام فاکتور */}
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px', scrollbarGutter: 'stable' }}>
                {factorLoading ? (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    🔄 در حال دریافت اقلام فاکتور از سرور...
                  </div>
                ) : factorError ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                    <div>⚠️ {factorError}</div>
                    <button onClick={() => handleFetchFactorBody(selectedFactor)} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                  </div>
                ) : factorBodyData.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '12px' }}>هیچ قلم کالایی برای این فاکتور ثبت نشده است.</div>
                ) : (
                  factorBodyData.map((item, idx) => (
                    <div 
                      key={idx} 
                      className="card" 
                      style={{ 
                        margin: 0, 
                        padding: '10px',
                        backgroundColor: 'var(--bg-secondary)',
                        borderRight: '4px solid var(--warning)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--text-primary)', textAlign: 'right' }}>
                        {item.productName}
                      </div>
                      
                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '1fr 1fr 1fr', 
                        gap: '6px', 
                        fontSize: '11px', 
                        color: 'var(--text-secondary)',
                        backgroundColor: 'var(--bg-primary)',
                        padding: '6px',
                        borderRadius: '6px',
                        marginTop: '4px'
                      }}>
                        <span><strong>تعداد:</strong> {item.qty}</span>
                        <span><strong>جز:</strong> {item.joz}</span>
                        <span><strong>کل:</strong> {item.meghdar}</span>
                      </div>

                      <div style={{ 
                        display: 'grid', 
                        gridTemplateColumns: '1fr 1fr', 
                        gap: '6px', 
                        fontSize: '11px', 
                        color: 'var(--text-secondary)',
                        marginTop: '4px'
                      }}>
                        <span><strong>فی:</strong> {item.fi.toLocaleString()} ریال</span>
                        <span><strong>مبلغ:</strong> {item.price.toLocaleString()} ریال</span>
                        <span><strong>تخفیف:</strong> {item.discount.toLocaleString()} ریال</span>
                        <span><strong>مالیات:</strong> {item.avarez.toLocaleString()} ریال</span>
                      </div>

                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between', 
                        alignItems: 'center', 
                        backgroundColor: 'var(--bg-primary)',
                        padding: '6px 10px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        marginTop: '4px'
                      }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>مبلغ نهایی:</span>
                        <strong style={{ color: 'var(--warning)', fontSize: '13px' }}>
                          {item.priceTotal.toLocaleString()} ریال
                        </strong>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* ۲. ریز صورت حساب مشتری (Invoice Statement) */}
          {selectedMandeCustomer && !selectedFactor && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }} className="fade-in">
              {/* ===== کارت مشتری با هدر ثابت و بدنه جمع‌شونده ===== */}
              <div
                style={{
                  margin: 0,
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: '14px',
                  border: '1px solid var(--border-color)',
                  borderTop: `4px solid ${effectiveMande?.vaz === 'بد' ? 'var(--danger)' : 'var(--primary)'}`,
                  boxShadow: 'var(--shadow-md)',
                  overflow: 'hidden',
                  userSelect: 'none',
                  flexShrink: 0
                }}
              >
                {/* ===== هدر ثابت (همیشه نمایش داده می‌شود) ===== */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  gap: '8px',
                  borderBottom: isHeaderCollapsed ? 'none' : '1px solid var(--border-color)',
                  transition: 'border-color 0.25s ease'
                }}>
                  {/* چپ: دکمه بازگشت با آیکون مدرن */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const cameFromCustomers = sessionStorage.getItem('came_from_customers') === 'true';
                      if (cameFromCustomers) {
                        sessionStorage.removeItem('came_from_customers');
                        onNavigate('customers');
                      } else {
                        setSelectedMandeCustomer(null);
                      }
                    }}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '20px',
                      padding: '4px 12px',
                      fontSize: '11px',
                      fontWeight: '700',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 19 12 12 5"></polyline>
                    </svg>
                    <span>بازگشت</span>
                  </button>

                  {/* وسط: نام مشتری + بج مانده (همیشه ثابت) */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, overflow: 'hidden', gap: '2px' }}>
                    <span style={{
                      fontSize: '12.5px',
                      fontWeight: '700',
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '100%'
                    }}>
                      👤 {selectedMandeCustomer.title}
                    </span>
                    {/* بج مانده - فقط وقتی جمع است نمایش داده می‌شود */}
                    <div style={{
                      maxHeight: isHeaderCollapsed ? '22px' : '0px',
                      opacity: isHeaderCollapsed ? 1 : 0,
                      overflow: 'hidden',
                      transition: 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease'
                    }}>
                      {effectiveMande && (
                        <span style={{
                          fontSize: '10px',
                          fontWeight: '700',
                          color: effectiveMande.vaz === 'بد' ? 'var(--danger)' : 'var(--primary)',
                          backgroundColor: effectiveMande.vaz === 'بد' ? 'rgba(239,68,68,0.08)' : 'var(--primary-glow)',
                          padding: '2px 8px',
                          borderRadius: '20px',
                          border: `1px solid ${effectiveMande.vaz === 'بد' ? 'var(--danger)' : 'var(--primary)'}`,
                          whiteSpace: 'nowrap'
                        }}>
                          {effectiveMande.vaz === 'بد' ? '🔴 بدهکار' : '🟢 طلبکار'} : {effectiveMande.mande?.toLocaleString()} ریال
                        </span>
                      )}
                    </div>
                  </div>

                  {/* راست: دکمه چرخشی جمع/باز کردن */}
                  <button
                    onClick={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: isHeaderCollapsed
                        ? 'linear-gradient(135deg, var(--primary), var(--primary-hover))'
                        : 'var(--bg-tertiary)',
                      border: `1.5px solid ${isHeaderCollapsed ? 'var(--primary)' : 'var(--border-color)'}`,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: isHeaderCollapsed ? '0 0 10px var(--primary-glow)' : 'none',
                      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                    title={isHeaderCollapsed ? 'نمایش جزئیات مشتری' : 'پنهان کردن جزئیات مشتری'}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={isHeaderCollapsed ? '#fff' : 'var(--text-secondary)'}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        transform: isHeaderCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                        transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>

                {/* ===== بدنه جمع‌شونده: جزئیات مشتری ===== */}
                <div style={{
                  maxHeight: isHeaderCollapsed ? '0px' : '500px',
                  opacity: isHeaderCollapsed ? 0 : 1,
                  overflow: 'hidden',
                  transition: 'max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease'
                }}>
                  <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                      <span><strong>کد:</strong> <span style={{ fontFamily: 'monospace', color: 'var(--text-primary)' }}>{selectedMandeCustomer.codeTafzil || selectedMandeCustomer.code_Tafzil || selectedMandeCustomer.code_tafzil || selectedMandeCustomer.code_Tafzili || selectedMandeCustomer.code_tafzili || selectedMandeCustomer.CodeTafzil || selectedMandeCustomer.CodeTafzili}</span></span>
                      {selectedMandeCustomer.tel && <span><strong>تلفن:</strong> {selectedMandeCustomer.tel}</span>}
                    </div>
                    {selectedMandeCustomer.address && (
                      <div><strong>نشانی:</strong> {selectedMandeCustomer.address}</div>
                    )}

                    {effectiveMande && (
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        backgroundColor: effectiveMande.vaz === 'بد' ? 'rgba(239, 68, 68, 0.08)' : 'var(--bg-primary)',
                        borderRadius: '10px',
                        padding: '8px 12px',
                        marginTop: '4px',
                        border: `1px solid ${effectiveMande.vaz === 'بد' ? 'var(--danger)' : 'var(--border-color)'}`
                      }}>
                        <span style={{ fontWeight: '700', color: effectiveMande.vaz === 'بد' ? 'var(--danger)' : 'var(--text-primary)' }}>کل مانده حساب:</span>
                        <strong style={{ fontSize: '13.5px', color: effectiveMande.vaz === 'بد' ? 'var(--danger)' : 'var(--primary)' }}>
                          {effectiveMande.mande?.toLocaleString()} ریال ({effectiveMande.vaz === 'بد' ? 'بدهکار' : effectiveMande.vaz === 'خوب' ? 'طلبکار' : effectiveMande.vaz})
                        </strong>
                      </div>
                    )}
                  </div>

                  {/* ===== دکمه تب جمع/باز پایین کارت ===== */}
                  <div
                    onClick={() => setIsHeaderCollapsed(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '6px',
                      cursor: 'pointer',
                      borderTop: '1px solid var(--border-color)',
                      color: 'var(--text-muted)',
                      fontSize: '11px',
                      fontWeight: '600',
                      transition: 'all 0.15s ease',
                      userSelect: 'none',
                      background: 'linear-gradient(to bottom, transparent, var(--bg-primary))'
                    }}
                    title="پنهان کردن جزئیات"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(180deg)' }}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                    <span>پنهان کردن جزئیات</span>
                  </div>
                </div>
              </div>

              {/* لیست اسناد ریز تراکنش‌ها */}
              <div 
                style={{ 
                  flex: 1, 
                  overflowY: 'auto', 
                  padding: '10px 4px 10px 14px', 
                  scrollbarGutter: 'stable' 
                }}
              >
                {invoiceLoading ? (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    🔄 در حال دریافت اقلام صورت حساب از سرور...
                  </div>
                ) : invoiceError ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                    <div>⚠️ {invoiceError}</div>
                    <button onClick={() => handleFetchInvoice(selectedMandeCustomer)} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                  </div>
                ) : invoiceData.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '12px' }}>هیچ سندی برای این مشتری ثبت نشده است.</div>
                ) : (
                  <div className="ledger-timeline-container">
                    {invoiceData.map((item, idx) => {
                      const isDebit = item.mab >= 0;
                      const isFactor = item.code_type == 16 && item.noe_sanad == "vo";
                      return (
                        <div 
                          key={idx} 
                          className={`ledger-card ${isFactor ? 'is-factor' : ''} ${isDebit ? 'debit-node' : 'credit-node'}`} 
                          onClick={() => {
                            if (isFactor) {
                              handleFetchFactorBody({
                                num: item.shomareSanad,
                                date_insert: item.dateSanad,
                                description: item.sharh,
                                totalPrice: item.mab
                              });
                            }
                          }}
                          style={{ 
                            borderRight: `4px solid ${isDebit ? '#10b981' : '#ef4444'}`
                          }}
                        >
                          <div className="ledger-card-header">
                            <span className="ledger-title">
                              <span className={`ledger-type-icon ${isDebit ? 'debit' : 'credit'}`}>
                                {isDebit ? (
                                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="12" y1="5" x2="12" y2="19"></line>
                                    <polyline points="19 12 12 19 5 12"></polyline>
                                  </svg>
                                ) : (
                                  <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                    <line x1="12" y1="19" x2="12" y2="5"></line>
                                    <polyline points="5 12 12 5 19 12"></polyline>
                                  </svg>
                                )}
                              </span>
                              {item.sharh}
                            </span>
                            {isFactor && (
                              <span className="ledger-view-items-btn">
                                <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                  <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                                </svg>
                                <span>مشاهده اقلام</span>
                              </span>
                            )}
                          </div>
                          
                          <div className="ledger-meta">
                            <span><strong>سند:</strong> {item.shomareSanad}</span>
                            <span><strong>تاریخ:</strong> {item.dateSanad}</span>
                          </div>

                          <div className="ledger-amount-row">
                            <span className="ledger-amount-label">{isDebit ? 'بدهکار (افزایش مانده):' : 'بستانکار (کاهش مانده):'}</span>
                            <strong className="ledger-amount-val" style={{ color: isDebit ? '#10b981' : '#ef4444' }}>
                              {item.mab.toLocaleString()} <span style={{ fontSize: '9px', fontWeight: 'normal' }}>ریال</span>
                            </strong>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ۳. لیست اصلی مانده حساب‌ها */}
          <div style={{ flex: 1, display: (selectedMandeCustomer || selectedFactor) ? 'none' : 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>
            
            {/* پنل سرچ و فیلترهای مانده حساب */}
            <div className="reports-filter-card">
              {sessionStorage.getItem('report_mode') === 'invoice' && (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: isInvoiceFilterCollapsed ? 'none' : '1px dashed var(--border-color)', paddingBottom: isInvoiceFilterCollapsed ? '0px' : '8px', marginBottom: isInvoiceFilterCollapsed ? '0px' : '10px', transition: 'all 0.25s' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '14px' }}>🧾</span>
                    <strong style={{ fontSize: '12.5px', color: 'var(--text-primary)' }}>صورت‌حساب مشتریان</strong>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsInvoiceFilterCollapsed(!isInvoiceFilterCollapsed)}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1.5px solid var(--border-color)',
                      borderRadius: '50%',
                      width: '28px',
                      height: '28px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-secondary)',
                      transition: 'all 0.25s ease',
                      boxShadow: '0 2px 5px rgba(0, 0, 0, 0.05)',
                      padding: 0
                    }}
                    title={isInvoiceFilterCollapsed ? 'نمایش فیلترها' : 'بستن فیلترها'}
                  >
                    <svg 
                      width="15" 
                      height="15" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      strokeWidth="2.8" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                      style={{ 
                        transform: isInvoiceFilterCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                        transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)' 
                      }}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>
              )}

              <div style={{
                maxHeight: (sessionStorage.getItem('report_mode') === 'invoice' && isInvoiceFilterCollapsed) ? '0px' : '60px',
                opacity: (sessionStorage.getItem('report_mode') === 'invoice' && isInvoiceFilterCollapsed) ? 0 : 1,
                overflow: 'hidden',
                transition: 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease',
                marginBottom: (sessionStorage.getItem('report_mode') === 'invoice' && isInvoiceFilterCollapsed) ? '0px' : '10px'
              }}>
                <div className="reports-filter-row">
                  {sessionStorage.getItem('report_mode') !== 'invoice' ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', userSelect: 'none' }}>
                        <input 
                          type="checkbox" 
                          id="zero-balance-toggle"
                          checked={showZeroBalance}
                          onChange={(e) => setShowZeroBalance(e.target.checked)}
                          style={{
                            width: '16px',
                            height: '16px',
                            accentColor: 'var(--primary)',
                            cursor: 'pointer'
                          }}
                        />
                        <span>نمایش مانده‌های صفر</span>
                      </label>
                      <button 
                        onClick={handleFetchMande} 
                        disabled={mandeLoading}
                        style={{
                          background: 'var(--bg-primary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          padding: '4px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-secondary)',
                          transition: 'all 0.15s ease'
                        }}
                        title="بروزرسانی لیست"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: mandeLoading ? 'rotate(360deg)' : 'none', transition: 'transform 0.8s ease' }}>
                          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                        </svg>
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ fontSize: '11px', fontWeight: '850', color: 'var(--text-secondary)' }}>📋 لیست کل مشتریان</div>
                      <button 
                        onClick={handleFetchMande} 
                        disabled={mandeLoading}
                        style={{
                          background: 'var(--bg-primary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          padding: '4px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'var(--text-secondary)'
                        }}
                        title="بروزرسانی لیست"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                        </svg>
                      </button>
                    </div>
                  )}

                  <select 
                    value={sortBy} 
                    onChange={(e) => setSortBy(e.target.value)}
                    className="input-field"
                    style={{ width: '130px', padding: '4px 8px', fontSize: '11px', height: '32px', marginBottom: 0 }}
                  >
                    <option value="title-asc">نام (الف-ی)</option>
                    <option value="title-desc">نام (ی-الف)</option>
                    <option value="mande-desc">بیشترین مانده</option>
                    <option value="mande-asc">کمترین مانده</option>
                  </select>
                </div>
              </div>

              <div className="search-input-wrapper">
                <input 
                  type="text" 
                  className="input-field search-input" 
                  placeholder="جستجو بر اساس نام، آدرس یا کد مشتری..."
                  value={mandeSearchQuery}
                  onChange={(e) => setMandeSearchQuery(e.target.value)}
                  style={{ fontSize: '12px', padding: '8px 36px 8px 8px', margin: 0 }}
                />
                <span className="search-icon" style={{ right: '12px', left: 'auto' }}>
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </span>
              </div>
            </div>

            {/* لیست نتایج مانده حساب */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px 2px 2px 14px', scrollbarGutter: 'stable' }}>

              {mandeLoading ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  🔄 در حال دریافت اطلاعات از سرور...
                </div>
              ) : mandeError ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                  <div>⚠️ {mandeError}</div>
                  <button onClick={handleFetchMande} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                </div>
              ) : filteredMandeData.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>مشتری یافت نشد.</div>
              ) : (
                <>
                  {filteredMandeData.slice(0, visibleMandeCount).map((item, idx) => {
                    const isBad = item.vaz === 'بد';
                    const isGood = item.vaz === 'خوب';
                    const statusClass = isBad ? 'status-bad' : isGood ? 'status-good' : 'status-neutral';
                    const statusLabel = isBad ? 'بدهکار' : isGood ? 'طلبکار' : item.vaz || 'بی‌حساب';
                    const firstChar = item.title ? item.title.trim().charAt(0) : '👤';

                    return (
                      <div 
                        key={idx} 
                        className="mande-card" 
                        onClick={() => handleFetchInvoice(item)}
                        style={{ 
                          borderRight: `4px solid ${isBad ? '#ef4444' : isGood ? '#10b981' : 'var(--border-color)'}`
                        }}
                      >
                        <div className="mande-card-header">
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%' }}>
                            <div className="mande-avatar">{firstChar}</div>
                            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
                              <h4 className="mande-customer-name" style={{ wordBreak: 'break-word' }}>{item.title}</h4>
                              <span className="mande-customer-code">کد تفضیل: {item.codeTafzil || item.code_Tafzil || item.code_tafzil || item.code_Tafzili || item.code_tafzili || item.CodeTafzil || item.CodeTafzili}</span>
                            </div>
                          </div>
                        </div>

                        <div className="mande-card-body">
                          {item.tel && (
                            <div className="mande-card-info-item">
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                              </svg>
                              <span style={{ fontFamily: 'monospace', fontSize: '11px', letterSpacing: '0.3px' }}>{item.tel}</span>
                            </div>
                          )}
                          {item.address && (
                            <div className="mande-card-info-item">
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 2a8 8 0 0 0-8 8c0 5.25 8 12 8 12s8-6.75 8-12a8 8 0 0 0-8-8z" />
                                <circle cx="12" cy="10" r="3" />
                              </svg>
                              <span className="mande-address-text">{item.address}</span>
                            </div>
                          )}
                        </div>

                        {item.mande !== undefined && (
                          <div className={`mande-badge-container ${statusClass}`}>
                            <span style={{ fontWeight: '700', color: 'var(--text-secondary)' }}>مانده حساب:</span>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <strong className={`mande-amount ${statusClass}`}>
                                {item.mande.toLocaleString()} <span style={{ fontSize: '9px', fontWeight: 'normal' }}>ریال</span>
                              </strong>
                              <span className={`mande-status-label ${statusClass}`}>{statusLabel}</span>
                            </div>
                          </div>
                        )}
                        
                        {/* فلش راهنمای ورود به ریز صورت حساب */}
                        <div style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.3, display: 'flex', alignItems: 'center' }}>
                          <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(180deg)', color: 'var(--text-secondary)' }}>
                            <polyline points="9 18 15 12 9 6" />
                          </svg>
                        </div>
                      </div>
                    );
                  })}
                  {filteredMandeData.length > visibleMandeCount && (
                    <div 
                      ref={mandeSentinelRef} 
                      style={{ 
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
          </div>
        </>
      )}

      {/* ۵. گزارش فروش بازاریاب (سرجمع) */}
      {activeReport === 'visitor-sales' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '12px' }}>
          
          {/* فیلترهای بالای گزارش فروش بازاریاب */}
          {isSalesFilterCollapsed ? (
            <div className="card clickable-card" 
              onClick={() => setIsSalesFilterCollapsed(false)}
              style={{ 
                padding: '10px 14px', 
                margin: 0, 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                backgroundColor: 'var(--bg-secondary)',
                borderRight: '4px solid var(--primary)',
                borderRadius: 'var(--radius-sm)',
                boxShadow: 'var(--shadow-sm)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: 'var(--text-primary)' }}>
                <span>📅</span>
                <strong>
                  {salesDateOption === 'daily' && `گزارش روزانه: ${salesFromDate}`}
                  {salesDateOption === 'monthly' && `گزارش ماهانه: ${monthList.find(m => m.value === selectedSalesMonth)?.label} ${selectedSalesYear}`}
                  {salesDateOption === 'custom' && `بازه تاریخ: از ${salesFromDate} تا ${salesToDate}`}
                </strong>
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSalesFilterCollapsed(false);
                }}
                className="btn btn-outline"
                style={{ padding: '4px 10px', fontSize: '11px', height: '28px', display: 'flex', alignItems: 'center', gap: '4px' }}
              >
                ✏️ تغییر فیلتر
              </button>
            </div>
          ) : (
            <div className="card" style={{ padding: '14px', margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative', zIndex: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🔍 تنظیم فیلترهای تاریخ</span>
                <button
                  type="button"
                  onClick={() => setIsSalesFilterCollapsed(true)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--primary)',
                    fontSize: '11.5px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '2px'
                  }}
                >
                  🔼 بستن فیلترها
                </button>
              </div>

              {/* انتخاب نوع فیلتر تاریخ */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
                <button
                  type="button"
                  onClick={() => setSalesDateOption('daily')}
                  className="btn"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    fontSize: '12.5px',
                    fontWeight: 'bold',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid ' + (salesDateOption === 'daily' ? 'var(--primary)' : 'var(--border-color)'),
                    backgroundColor: salesDateOption === 'daily' ? 'var(--primary-glow)' : 'var(--bg-secondary)',
                    color: salesDateOption === 'daily' ? 'var(--primary)' : 'var(--text-primary)',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    height: '38px'
                  }}
                >
                  روزانه
                </button>
                
                <button
                  type="button"
                  onClick={() => setSalesDateOption('monthly')}
                  className="btn"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    fontSize: '12.5px',
                    fontWeight: 'bold',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid ' + (salesDateOption === 'monthly' ? 'var(--primary)' : 'var(--border-color)'),
                    backgroundColor: salesDateOption === 'monthly' ? 'var(--primary-glow)' : 'var(--bg-secondary)',
                    color: salesDateOption === 'monthly' ? 'var(--primary)' : 'var(--text-primary)',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    height: '38px'
                  }}
                >
                  ماهانه
                </button>
                
                <button
                  type="button"
                  onClick={() => setSalesDateOption('custom')}
                  className="btn"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    fontSize: '12.5px',
                    fontWeight: 'bold',
                    borderRadius: 'var(--radius-sm)',
                    border: '1.5px solid ' + (salesDateOption === 'custom' ? 'var(--primary)' : 'var(--border-color)'),
                    backgroundColor: salesDateOption === 'custom' ? 'var(--primary-glow)' : 'var(--bg-secondary)',
                    color: salesDateOption === 'custom' ? 'var(--primary)' : 'var(--text-primary)',
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    height: '38px'
                  }}
                >
                  بازه تاریخ
                </button>
              </div>

              {/* کنترل‌های تاریخ بسته به نوع انتخاب */}
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                {salesDateOption === 'daily' && (
                  <JalaliDatePicker
                    label="انتخاب تاریخ:"
                    value={salesFromDate}
                    onChange={(newVal) => {
                      setSalesFromDate(newVal);
                      setSalesToDate(newVal);
                    }}
                  />
                )}

                {salesDateOption === 'monthly' && (
                  <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                    <div style={{ flex: 1.5, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>انتخاب ماه:</label>
                      <select
                        className="input-field"
                        value={selectedSalesMonth}
                        onChange={(e) => setSelectedSalesMonth(parseInt(e.target.value))}
                        style={{ padding: '6px 8px', fontSize: '13px', height: '36px' }}
                      >
                        {monthList.map(m => (
                          <option key={m.value} value={m.value}>{m.label}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>سال:</label>
                      <select
                        className="input-field"
                        value={selectedSalesYear}
                        onChange={(e) => setSelectedSalesYear(parseInt(e.target.value))}
                        style={{ padding: '6px 8px', fontSize: '13px', height: '36px' }}
                      >
                        {Array.from({ length: 4 }, (_, i) => moment().jYear() - 2 + i).map(y => (
                          <option key={y} value={y}>{y}</option>
                        ))}
                      </select>
                    </div>

                    <div style={{ flex: 1.8, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <span className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>بازه محاسبه شده:</span>
                      <div style={{ 
                        height: '36px', 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center',
                        backgroundColor: 'var(--bg-primary)',
                        border: '1.5px solid var(--border-color)',
                        borderRadius: 'var(--radius-sm)',
                        fontSize: '11.5px',
                        color: 'var(--text-secondary)',
                        fontFamily: 'monospace'
                      }}>
                        از {salesFromDate.substring(5)} تا {salesToDate.substring(5)}
                      </div>
                    </div>
                  </div>
                )}

                {salesDateOption === 'custom' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <JalaliDatePicker
                        label="از تاریخ:"
                        value={salesFromDate}
                        onChange={setSalesFromDate}
                        align="right"
                      />
                      <JalaliDatePicker
                        label="تا تاریخ:"
                        value={salesToDate}
                        onChange={setSalesToDate}
                        align="left"
                      />
                    </div>
                  </div>
                )}
              </div>

              <button 
                onClick={handleFetchVisitorSales} 
                disabled={visitorSalesLoading}
                className="btn btn-primary"
                style={{ width: '100%', padding: '10px', fontSize: '13.5px', marginTop: '4px', height: '42px' }}
              >
                {visitorSalesLoading ? '🔄 در حال بارگیری...' : '📊 نمایش گزارش فروش'}
              </button>
            </div>
          )}

          {/* لیست خروجی گزارش فروش بازاریاب */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '8px' }}>
            {visitorSalesLoading ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>
                🔄 در حال دریافت اطلاعات از سرور...
              </div>
            ) : visitorSalesError ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12.5px' }}>
                ⚠️ {visitorSalesError}
              </div>
            ) : visitorSalesData.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12.5px' }}>
                برای مشاهده گزارش، بازه تاریخ مورد نظر را تنظیم کرده و دکمه بالا را بزنید.
              </div>
            ) : (
              <>
                {visitorSalesData.map((item, idx) => (
                  <div key={idx} className="card" style={{ margin: 0, padding: '12px', borderRight: '4.5px solid var(--primary)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
                      <h4 style={{ fontSize: '13.5px', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                        👤 {item.title || 'بدون عنوان'}
                      </h4>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                        کد بازاریاب: {item.codeBazaryab}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '12px', color: 'var(--text-secondary)' }}>
                      <div>
                        تعداد فاکتورها: <strong style={{ color: 'var(--text-primary)' }}>{item.tedFac}</strong>
                      </div>
                      <div>
                        تعداد سطرها: <strong style={{ color: 'var(--text-primary)' }}>{item.tedSatr}</strong>
                      </div>
                    </div>

                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: '1fr 1fr', 
                      gap: '8px', 
                      backgroundColor: 'var(--bg-primary)', 
                      padding: '8px', 
                      borderRadius: '8px', 
                      marginTop: '4px',
                      fontSize: '11.5px'
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>مبلغ فروش:</span>
                        <strong style={{ color: 'var(--text-primary)' }}>{item.priceFac?.toLocaleString()} ریال</strong>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>برگشتی:</span>
                        <strong style={{ color: 'var(--danger)' }}>{item.barFac?.toLocaleString()} ریال</strong>
                      </div>
                    </div>

                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      backgroundColor: 'var(--primary-glow)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      fontSize: '12.5px',
                      border: '1px solid var(--primary-glow)',
                      marginTop: '2px'
                    }}>
                      <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>خالص فروش:</span>
                      <strong style={{ color: 'var(--primary)', fontSize: '14.5px', fontWeight: '800' }}>
                        {item.mabKhales?.toLocaleString()} ریال
                      </strong>
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* فوتر جمع کل گزارش فروش */}
          {visitorSalesData.length > 0 && !visitorSalesLoading && (
            <div className="card" style={{ 
              margin: 0, 
              padding: '12px', 
              borderTop: '3px solid var(--primary)', 
              borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
              backgroundColor: 'var(--bg-secondary)', 
              boxShadow: '0 -4px 10px rgba(0,0,0,0.05)',
              display: 'flex',
              flexDirection: 'column',
              gap: '6px'
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                <div>
                  جمع فروش: <strong style={{ color: 'var(--text-primary)' }}>
                    {visitorSalesData.reduce((acc, curr) => acc + (curr.priceFac || 0), 0).toLocaleString()} ریال
                  </strong>
                </div>
                <div>
                  جمع برگشتی: <strong style={{ color: 'var(--danger)' }}>
                    {visitorSalesData.reduce((acc, curr) => acc + (curr.barFac || 0), 0).toLocaleString()} ریال
                  </strong>
                </div>
              </div>
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                backgroundColor: 'var(--secondary-glow)',
                border: '1px solid var(--secondary)',
                padding: '8px 12px',
                borderRadius: '8px',
                fontSize: '13px',
                marginTop: '4px'
              }}>
                <span style={{ color: 'var(--secondary-hover)', fontWeight: 'bold' }}>جمع خالص فروش:</span>
                <strong style={{ color: 'var(--secondary-hover)', fontSize: '15px', fontWeight: '800' }}>
                  {visitorSalesData.reduce((acc, curr) => acc + (curr.mabKhales || 0), 0).toLocaleString()} ریال
                </strong>
              </div>
            </div>
          )}

        </div>
      )}

      {/* ۶. لیست فاکتورهای مشتری (customer-factors) */}
      {activeReport === 'customer-factors' && (
        <>
          {/* جزئیات فاکتور انتخاب‌شده */}
          {selectedFactorItem && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }} className="fade-in">
              {/* ===== کارت هدر فاکتور با بدنه جمع‌شونده ===== */}
              <div
                style={{
                  margin: 0,
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: '14px',
                  border: '1px solid var(--border-color)',
                  borderTop: '4px solid var(--warning)',
                  boxShadow: 'var(--shadow-md)',
                  overflow: 'hidden',
                  userSelect: 'none',
                  flexShrink: 0
                }}
              >
                {/* هدر ثابت */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  gap: '8px',
                  borderBottom: isFactorHeaderCollapsed ? 'none' : '1px solid var(--border-color)',
                  transition: 'border-color 0.25s ease'
                }}>
                  {/* دکمه بازگشت */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFactorItem(null);
                    }}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '20px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: '600',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      transition: 'background 0.15s ease'
                    }}
                  >
                    ↩ بازگشت
                  </button>

                  {/* وسط: شماره فاکتور + بج مبلغ وقتی جمع شده */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, overflow: 'hidden', gap: '2px' }}>
                    <span style={{
                      fontSize: '12.5px',
                      fontWeight: '700',
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '100%'
                    }}>
                      🧾 فاکتور شماره {selectedFactorItem.num}
                    </span>
                    <div style={{
                      maxHeight: isFactorHeaderCollapsed ? '22px' : '0px',
                      opacity: isFactorHeaderCollapsed ? 1 : 0,
                      overflow: 'hidden',
                      transition: 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease'
                    }}>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: '600',
                        color: 'var(--warning)',
                        backgroundColor: 'rgba(231, 177, 10, 0.08)',
                        padding: '2px 8px',
                        borderRadius: '20px',
                        border: '1px solid var(--warning)',
                        whiteSpace: 'nowrap'
                      }}>
                        💰 {selectedFactorItem.totalPrice?.toLocaleString()} ریال
                      </span>
                    </div>
                  </div>

                  {/* دکمه جمع/باز */}
                  <button
                    onClick={() => setIsFactorHeaderCollapsed(!isFactorHeaderCollapsed)}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: isFactorHeaderCollapsed
                        ? 'linear-gradient(135deg, var(--primary), var(--primary-hover))'
                        : 'var(--bg-tertiary)',
                      border: `2px solid ${isFactorHeaderCollapsed ? 'var(--primary)' : 'var(--border-color)'}`,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: isFactorHeaderCollapsed ? '0 0 10px var(--primary-glow)' : 'none',
                      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={isFactorHeaderCollapsed ? '#fff' : 'var(--text-secondary)'}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        transform: isFactorHeaderCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                        transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>

                {/* بدنه جمع‌شونده: جزئیات فاکتور */}
                <div style={{
                  maxHeight: isFactorHeaderCollapsed ? '0px' : '220px',
                  opacity: isFactorHeaderCollapsed ? 0 : 1,
                  overflow: 'hidden',
                  transition: 'max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease'
                }}>
                  <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><strong>تاریخ:</strong> {selectedFactorItem.date_Insert}</div>
                      <div><strong>کد مشتری:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedFactorItem.code_Tafzili}</span></div>
                    </div>
                    <div><strong>نام مشتری:</strong> {selectedFactorItem.title}</div>
                    {selectedFactorItem.address && <div><strong>آدرس:</strong> {selectedFactorItem.address}</div>}
                    {selectedFactorItem.tel && <div><strong>تلفن:</strong> {selectedFactorItem.tel}</div>}
                    {selectedFactorItem.description && <div><strong>توضیحات:</strong> {selectedFactorItem.description}</div>}

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: 'rgba(231, 177, 10, 0.08)',
                      borderRadius: '12px',
                      padding: '8px 12px',
                      marginTop: '4px',
                      border: '1px solid var(--warning)'
                    }}>
                      <span style={{ fontWeight: '600', color: 'var(--warning)' }}>مبلغ کل فاکتور:</span>
                      <strong style={{ fontSize: '14px', color: 'var(--warning)' }}>
                        {selectedFactorItem.totalPrice?.toLocaleString()} ریال
                      </strong>
                    </div>
                  </div>

                  {/* دکمه جمع کردن */}
                  <div
                    onClick={() => setIsFactorHeaderCollapsed(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '8px',
                      cursor: 'pointer',
                      borderTop: '1px solid var(--border-color)',
                      color: 'var(--text-muted)',
                      fontSize: '11px',
                      fontWeight: '600',
                      letterSpacing: '0.03em',
                      userSelect: 'none',
                      background: 'linear-gradient(to bottom, transparent, var(--bg-primary))'
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(180deg)' }}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                    پنهان کردن جزئیات
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(180deg)' }}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* لیست اقلام فاکتور */}
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px', scrollbarGutter: 'stable' }}>
                {factorItemBodyLoading ? (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    🔄 در حال دریافت اقلام فاکتور از سرور...
                  </div>
                ) : factorItemBodyError ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                    <div>⚠️ {factorItemBodyError}</div>
                    <button onClick={() => handleFetchFactorItemBody(selectedFactorItem)} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                  </div>
                ) : factorItemBodyData.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '12px' }}>هیچ قلم کالایی برای این فاکتور ثبت نشده است.</div>
                ) : (
                  factorItemBodyData.map((item, idx) => (
                    <div
                      key={idx}
                      className="card"
                      style={{
                        margin: 0,
                        padding: '10px',
                        backgroundColor: 'var(--bg-secondary)',
                        borderRight: '4px solid var(--warning)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--text-primary)', textAlign: 'right' }}>
                        {item.productName}
                      </div>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                        gap: '6px',
                        fontSize: '11px',
                        color: 'var(--text-secondary)',
                        backgroundColor: 'var(--bg-primary)',
                        padding: '6px',
                        borderRadius: '6px',
                        marginTop: '4px'
                      }}>
                        <span><strong>تعداد:</strong> {item.qty}</span>
                        <span><strong>جز:</strong> {item.joz}</span>
                        <span><strong>کل:</strong> {item.meghdar}</span>
                      </div>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '6px',
                        fontSize: '11px',
                        color: 'var(--text-secondary)',
                        marginTop: '4px'
                      }}>
                        <span><strong>فی:</strong> {item.fi?.toLocaleString()} ریال</span>
                        <span><strong>مبلغ:</strong> {item.price?.toLocaleString()} ریال</span>
                        <span><strong>تخفیف:</strong> {item.discount?.toLocaleString()} ریال</span>
                        <span><strong>مالیات:</strong> {item.avarez?.toLocaleString()} ریال</span>
                      </div>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: 'var(--bg-primary)',
                        padding: '6px 10px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        marginTop: '4px'
                      }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>مبلغ نهایی:</span>
                        <strong style={{ color: 'var(--warning)', fontSize: '13px' }}>
                          {item.priceTotal?.toLocaleString()} ریال
                        </strong>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* لیست اصلی فاکتورهای مشتری */}
          <div style={{ flex: 1, display: selectedFactorItem ? 'none' : 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>

            {/* فیلتر تاریخ فاکتورها */}
            {isFactorsFilterCollapsed ? (
              <div
                onClick={() => setIsFactorsFilterCollapsed(false)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  margin: 0,
                  cursor: 'pointer',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRight: '4px solid var(--warning)',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: 'var(--shadow-sm)',
                  flexShrink: 0
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: 'var(--text-primary)' }}>
                  <span>📅</span>
                  <strong>
                    {factorsDateOption === 'daily' && `فاکتورهای امروز: ${factorsFromDate}`}
                    {factorsDateOption === 'monthly' && `فاکتورهای ماهانه: ${monthList.find(m => m.value === selectedFactorsMonth)?.label} ${selectedFactorsYear}`}
                    {factorsDateOption === 'custom' && `بازه تاریخ: از ${factorsFromDate} تا ${factorsToDate}`}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsFactorsFilterCollapsed(false);
                  }}
                  className="btn btn-outline"
                  style={{ padding: '4px 10px', fontSize: '11px', height: '28px', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  ✏️ تغییر فیلتر
                </button>
              </div>
            ) : (
              <div className="card" style={{ padding: '14px', margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', flexShrink: 0, position: 'relative', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🔍 فیلتر فاکتورها بر اساس تاریخ</span>
                  <button
                    type="button"
                    onClick={() => setIsFactorsFilterCollapsed(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--warning)',
                      fontSize: '11.5px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '2px'
                    }}
                  >
                    🔼 بستن فیلتر
                  </button>
                </div>

                {/* انتخاب نوع فیلتر تاریخ */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setFactorsDateOption('daily')}
                    className="btn"
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontSize: '12.5px',
                      fontWeight: 'bold',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid ' + (factorsDateOption === 'daily' ? 'var(--warning)' : 'var(--border-color)'),
                      backgroundColor: factorsDateOption === 'daily' ? 'rgba(231, 177, 10, 0.08)' : 'var(--bg-secondary)',
                      color: factorsDateOption === 'daily' ? 'var(--warning)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      height: '38px'
                    }}
                  >
                    روزانه
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setFactorsDateOption('monthly')}
                    className="btn"
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontSize: '12.5px',
                      fontWeight: 'bold',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid ' + (factorsDateOption === 'monthly' ? 'var(--warning)' : 'var(--border-color)'),
                      backgroundColor: factorsDateOption === 'monthly' ? 'rgba(231, 177, 10, 0.08)' : 'var(--bg-secondary)',
                      color: factorsDateOption === 'monthly' ? 'var(--warning)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      height: '38px'
                    }}
                  >
                    ماهانه
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setFactorsDateOption('custom')}
                    className="btn"
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontSize: '12.5px',
                      fontWeight: 'bold',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid ' + (factorsDateOption === 'custom' ? 'var(--warning)' : 'var(--border-color)'),
                      backgroundColor: factorsDateOption === 'custom' ? 'rgba(231, 177, 10, 0.08)' : 'var(--bg-secondary)',
                      color: factorsDateOption === 'custom' ? 'var(--warning)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      height: '38px'
                    }}
                  >
                    بازه تاریخ
                  </button>
                </div>

                {/* کنترل‌های تاریخ بسته به نوع انتخاب */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {factorsDateOption === 'daily' && (
                    <JalaliDatePicker
                      label="انتخاب تاریخ:"
                      value={factorsFromDate}
                      onChange={(newVal) => {
                        setFactorsFromDate(newVal);
                        setFactorsToDate(newVal);
                      }}
                    />
                  )}

                  {factorsDateOption === 'monthly' && (
                    <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                      <div style={{ flex: 1.5, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>انتخاب ماه:</label>
                        <select
                          className="input-field"
                          value={selectedFactorsMonth}
                          onChange={(e) => setSelectedFactorsMonth(parseInt(e.target.value))}
                          style={{ padding: '6px 8px', fontSize: '13px', height: '36px' }}
                        >
                          {monthList.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>سال:</label>
                        <select
                          className="input-field"
                          value={selectedFactorsYear}
                          onChange={(e) => setSelectedFactorsYear(parseInt(e.target.value))}
                          style={{ padding: '6px 8px', fontSize: '13px', height: '36px' }}
                        >
                          {Array.from({ length: 4 }, (_, i) => moment().jYear() - 2 + i).map(y => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ flex: 1.8, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>بازه محاسبه شده:</span>
                        <div style={{ 
                          height: '36px', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          backgroundColor: 'var(--bg-primary)',
                          border: '1.5px solid var(--border-color)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '11.5px',
                          color: 'var(--text-secondary)',
                          fontFamily: 'monospace'
                        }}>
                          از {factorsFromDate.substring(5)} تا {factorsToDate.substring(5)}
                        </div>
                      </div>
                    </div>
                  )}

                  {factorsDateOption === 'custom' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <JalaliDatePicker
                          label="از تاریخ:"
                          value={factorsFromDate}
                          onChange={setFactorsFromDate}
                          align="right"
                        />
                        <JalaliDatePicker
                          label="تا تاریخ:"
                          value={factorsToDate}
                          onChange={setFactorsToDate}
                          align="left"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => {
                    handleFetchFactorsList(factorsFromDate, factorsToDate);
                  }} 
                  disabled={factorsListLoading}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '10px', fontSize: '13.5px', marginTop: '4px', height: '42px', color: '#fff', fontWeight: 'bold' }}
                >
                  {factorsListLoading ? '🔄 در حال بارگیری...' : '📊 اعمال فیلتر تاریخ'}
                </button>
              </div>
            )}

            {/* پنل جستجو و بروزرسانی */}
            <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)' }}>🧾 لیست فاکتورها</div>
                  <button
                    onClick={() => handleFetchFactorsList(factorsFromDate, factorsToDate)}
                    disabled={factorsListLoading}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', padding: '2px', display: 'flex', alignItems: 'center' }}
                    title="بروزرسانی لیست"
                  >
                    🔄
                  </button>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {factorsListData.length > 0 ? `${filteredFactorsList.length} فاکتور` : ''}
                </span>
              </div>

              <div className="search-input-wrapper">
                <input
                  type="text"
                  className="input-field search-input"
                  placeholder="جستجو بر اساس نام مشتری، شماره فاکتور یا کد مشتری..."
                  value={factorsSearchQuery}
                  onChange={(e) => setFactorsSearchQuery(e.target.value)}
                  style={{ fontSize: '12px', padding: '8px 32px 8px 8px' }}
                />
                <span className="search-icon">🔍</span>
              </div>
            </div>

            {/* لیست نتایج فاکتورها */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px', scrollbarGutter: 'stable' }}>
              {factorsListLoading ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  🔄 در حال دریافت فاکتورها از سرور...
                </div>
              ) : factorsListError ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                  <div>⚠️ {factorsListError}</div>
                  <button onClick={() => handleFetchFactorsList(factorsFromDate, factorsToDate)} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                </div>
              ) : filteredFactorsList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>
                  {factorsDateOption === 'daily' 
                    ? 'فاکتوری برای امروز یافت نشد. می‌توانید فیلتر تاریخ را برای مشاهده فاکتورهای ماه یا بازه دلخواه تغییر دهید.' 
                    : 'فاکتوری در این بازه تاریخی یافت نشد.'}
                </div>
              ) : (
                filteredFactorsList.map((item, idx) => (
                  <div
                    key={idx}
                    className="card clickable-card"
                    onClick={() => handleFetchFactorItemBody(item)}
                    style={{
                      margin: 0,
                      padding: '12px',
                      cursor: 'pointer',
                      borderRight: '4px solid var(--warning)',
                      transition: 'transform 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <h4 style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', flex: 1, textAlign: 'right' }}>
                        {item.title}
                      </h4>
                      <span style={{
                        fontSize: '11px',
                        color: 'var(--primary)',
                        fontFamily: 'monospace',
                        backgroundColor: 'var(--primary-glow)',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        border: '1px solid var(--primary-glow)',
                        marginRight: '8px',
                        whiteSpace: 'nowrap'
                      }}>
                        ش: {item.num}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                      <span><strong>تاریخ:</strong> {item.date_Insert}</span>
                      <span><strong>کد مشتری:</strong> {item.code_Tafzili}</span>
                    </div>

                    {item.description && (
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                        <strong>توضیحات:</strong> {item.description}
                      </div>
                    )}

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'rgba(231, 177, 10, 0.08)',
                      padding: '6px 10px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      border: '1px solid var(--warning)'
                    }}>
                      <span style={{ fontWeight: '600', color: 'var(--warning)' }}>مبلغ فاکتور:</span>
                      <strong style={{ color: 'var(--warning)', fontSize: '13px' }}>
                        {item.totalPrice?.toLocaleString()} ریال
                      </strong>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* ۷. لیست برگشت از فروش (sales-returns) */}
      {activeReport === 'sales-returns' && (
        <>
          {/* جزئیات فاکتور مرجوعی انتخاب‌شده */}
          {selectedReturnItem && (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }} className="fade-in">
              {/* ===== کارت هدر مرجوعی با بدنه جمع‌شونده ===== */}
              <div
                style={{
                  margin: 0,
                  backgroundColor: 'var(--bg-secondary)',
                  borderRadius: '14px',
                  border: '1px solid var(--border-color)',
                  borderTop: '4px solid var(--danger)',
                  boxShadow: 'var(--shadow-md)',
                  overflow: 'hidden',
                  userSelect: 'none',
                  flexShrink: 0
                }}
              >
                {/* هدر ثابت */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  gap: '8px',
                  borderBottom: isReturnHeaderCollapsed ? 'none' : '1px solid var(--border-color)',
                  transition: 'border-color 0.25s ease'
                }}>
                  {/* دکمه بازگشت */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedReturnItem(null);
                    }}
                    style={{
                      background: 'var(--bg-tertiary)',
                      border: '1px solid var(--border-color)',
                      borderRadius: '20px',
                      padding: '4px 10px',
                      fontSize: '11px',
                      fontWeight: '600',
                      color: 'var(--text-secondary)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      whiteSpace: 'nowrap',
                      flexShrink: 0,
                      transition: 'background 0.15s ease'
                    }}
                  >
                    ↩ بازگشت
                  </button>

                  {/* وسط: شماره مرجوعی + بج مبلغ وقتی جمع شده */}
                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, overflow: 'hidden', gap: '2px' }}>
                    <span style={{
                      fontSize: '12.5px',
                      fontWeight: '700',
                      color: 'var(--text-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      maxWidth: '100%'
                    }}>
                      🧾 مرجوعی شماره {selectedReturnItem.num}
                    </span>
                    <div style={{
                      maxHeight: isReturnHeaderCollapsed ? '22px' : '0px',
                      opacity: isReturnHeaderCollapsed ? 1 : 0,
                      overflow: 'hidden',
                      transition: 'max-height 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s ease'
                    }}>
                      <span style={{
                        fontSize: '10px',
                        fontWeight: '600',
                        color: 'var(--danger)',
                        backgroundColor: 'var(--danger-glow)',
                        padding: '2px 8px',
                        borderRadius: '20px',
                        border: '1px solid var(--danger)',
                        whiteSpace: 'nowrap'
                      }}>
                        💰 {selectedReturnItem.totalPrice?.toLocaleString()} ریال
                      </span>
                    </div>
                  </div>

                  {/* دکمه جمع/باز */}
                  <button
                    onClick={() => setIsReturnHeaderCollapsed(!isReturnHeaderCollapsed)}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '50%',
                      background: isReturnHeaderCollapsed
                        ? 'linear-gradient(135deg, var(--danger), var(--danger-hover))'
                        : 'var(--bg-tertiary)',
                      border: `2px solid ${isReturnHeaderCollapsed ? 'var(--danger)' : 'var(--border-color)'}`,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      boxShadow: isReturnHeaderCollapsed ? '0 0 10px var(--danger-glow)' : 'none',
                      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke={isReturnHeaderCollapsed ? '#fff' : 'var(--text-secondary)'}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        transform: isReturnHeaderCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
                        transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                      }}
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </button>
                </div>

                {/* بدنه جمع‌شونده: جزئیات فاکتور برگشتی */}
                <div style={{
                  maxHeight: isReturnHeaderCollapsed ? '0px' : '240px',
                  opacity: isReturnHeaderCollapsed ? 0 : 1,
                  overflow: 'hidden',
                  transition: 'max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s ease'
                }}>
                  <div style={{ padding: '10px 14px', display: 'flex', flexDirection: 'column', gap: '5px', fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <div><strong>تاریخ مرجوعی:</strong> {selectedReturnItem.date_insert}</div>
                      <div><strong>کد مشتری:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedReturnItem.code_Tafzili}</span></div>
                    </div>
                    <div><strong>نام مشتری:</strong> {selectedReturnItem.title}</div>
                    {selectedReturnItem.num_Factor > 0 && <div><strong>فاکتور مرجع:</strong> <span style={{ fontFamily: 'monospace' }}>{selectedReturnItem.num_Factor}</span></div>}
                    {selectedReturnItem.elateMarjoo && <div><strong>علت مرجوعی:</strong> <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{selectedReturnItem.elateMarjoo}</span></div>}
                    {selectedReturnItem.description && <div><strong>توضیحات:</strong> {selectedReturnItem.description}</div>}

                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      backgroundColor: 'var(--danger-glow)',
                      borderRadius: '12px',
                      padding: '8px 12px',
                      marginTop: '4px',
                      border: '1px solid var(--danger)'
                    }}>
                      <span style={{ fontWeight: '600', color: 'var(--danger-hover)' }}>مبلغ کل مرجوعی:</span>
                      <strong style={{ fontSize: '14px', color: 'var(--danger-hover)' }}>
                        {selectedReturnItem.totalPrice?.toLocaleString()} ریال
                      </strong>
                    </div>
                  </div>

                  {/* دکمه جمع کردن */}
                  <div
                    onClick={() => setIsReturnHeaderCollapsed(true)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '6px',
                      padding: '8px',
                      cursor: 'pointer',
                      borderTop: '1px solid var(--border-color)',
                      color: 'var(--text-muted)',
                      fontSize: '11px',
                      fontWeight: '600',
                      letterSpacing: '0.03em',
                      userSelect: 'none',
                      background: 'linear-gradient(to bottom, transparent, var(--bg-primary))'
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(180deg)' }}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                    پنهان کردن جزئیات
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: 'rotate(180deg)' }}>
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* لیست اقلام برگشت از فروش */}
              <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px', scrollbarGutter: 'stable' }}>
                {returnItemBodyLoading ? (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                    🔄 در حال دریافت اقلام مرجوعی از سرور...
                  </div>
                ) : returnItemBodyError ? (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                    <div>⚠️ {returnItemBodyError}</div>
                    <button onClick={() => handleFetchReturnItemBody(selectedReturnItem)} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                  </div>
                ) : returnItemBodyData.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '12px' }}>هیچ قلم کالایی برای این مرجوعی ثبت نشده است.</div>
                ) : (
                  returnItemBodyData.map((item, idx) => (
                    <div
                      key={idx}
                      className="card"
                      style={{
                        margin: 0,
                        padding: '10px',
                        backgroundColor: 'var(--bg-secondary)',
                        borderRight: '4px solid var(--danger)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ fontSize: '12.5px', fontWeight: '600', color: 'var(--text-primary)', textAlign: 'right' }}>
                        {item.productName}
                      </div>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr 1fr',
                        gap: '6px',
                        fontSize: '11px',
                        color: 'var(--text-secondary)',
                        backgroundColor: 'var(--bg-primary)',
                        padding: '6px',
                        borderRadius: '6px',
                        marginTop: '4px'
                      }}>
                        <span><strong>تعداد:</strong> {item.qty}</span>
                        <span><strong>جز:</strong> {item.joz}</span>
                        <span><strong>کل:</strong> {item.meghdar}</span>
                      </div>

                      <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '6px',
                        fontSize: '11px',
                        color: 'var(--text-secondary)',
                        marginTop: '4px'
                      }}>
                        <span><strong>فی:</strong> {item.fi?.toLocaleString()} ریال</span>
                        <span><strong>مبلغ:</strong> {item.price?.toLocaleString()} ریال</span>
                        <span><strong>تخفیف:</strong> {item.discount?.toLocaleString()} ریال</span>
                        <span><strong>مالیات:</strong> {item.avarez?.toLocaleString()} ریال</span>
                      </div>

                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: 'var(--bg-primary)',
                        padding: '6px 10px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        marginTop: '4px'
                      }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>مبلغ نهایی:</span>
                        <strong style={{ color: 'var(--danger)', fontSize: '13px' }}>
                          {item.priceTotal?.toLocaleString()} ریال
                        </strong>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* لیست اصلی فاکتورهای برگشت از فروش */}
          <div style={{ flex: 1, display: selectedReturnItem ? 'none' : 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>

            {/* فیلتر تاریخ مرجوعی‌ها */}
            {isReturnsFilterCollapsed ? (
              <div
                onClick={() => setIsReturnsFilterCollapsed(false)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  margin: 0,
                  cursor: 'pointer',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRight: '4px solid var(--danger)',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: 'var(--shadow-sm)',
                  flexShrink: 0
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: 'var(--text-primary)' }}>
                  <span>📅</span>
                  <strong>
                    {returnsDateOption === 'daily' && `مرجوعی‌های امروز: ${returnsFromDate}`}
                    {returnsDateOption === 'monthly' && `مرجوعی‌های ماهانه: ${monthList.find(m => m.value === selectedReturnsMonth)?.label} ${selectedReturnsYear}`}
                    {returnsDateOption === 'custom' && `بازه تاریخ: از ${returnsFromDate} تا ${returnsToDate}`}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsReturnsFilterCollapsed(false);
                  }}
                  className="btn btn-outline"
                  style={{ padding: '4px 10px', fontSize: '11px', height: '28px', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  ✏️ تغییر فیلتر
                </button>
              </div>
            ) : (
              <div className="card" style={{ padding: '14px', margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', flexShrink: 0, position: 'relative', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🔍 فیلتر مرجوعی‌ها بر اساس تاریخ</span>
                  <button
                    type="button"
                    onClick={() => setIsReturnsFilterCollapsed(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--danger)',
                      fontSize: '11.5px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '2px'
                    }}
                  >
                    🔼 بستن فیلتر
                  </button>
                </div>

                {/* انتخاب نوع فیلتر تاریخ */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '4px' }}>
                  <button
                    type="button"
                    onClick={() => setReturnsDateOption('daily')}
                    className="btn"
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontSize: '12.5px',
                      fontWeight: 'bold',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid ' + (returnsDateOption === 'daily' ? 'var(--danger)' : 'var(--border-color)'),
                      backgroundColor: returnsDateOption === 'daily' ? 'var(--danger-glow)' : 'var(--bg-secondary)',
                      color: returnsDateOption === 'daily' ? 'var(--danger)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      height: '38px'
                    }}
                  >
                    روزانه
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setReturnsDateOption('monthly')}
                    className="btn"
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontSize: '12.5px',
                      fontWeight: 'bold',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid ' + (returnsDateOption === 'monthly' ? 'var(--danger)' : 'var(--border-color)'),
                      backgroundColor: returnsDateOption === 'monthly' ? 'var(--danger-glow)' : 'var(--bg-secondary)',
                      color: returnsDateOption === 'monthly' ? 'var(--danger)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      height: '38px'
                    }}
                  >
                    ماهانه
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => setReturnsDateOption('custom')}
                    className="btn"
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      fontSize: '12.5px',
                      fontWeight: 'bold',
                      borderRadius: 'var(--radius-sm)',
                      border: '1.5px solid ' + (returnsDateOption === 'custom' ? 'var(--danger)' : 'var(--border-color)'),
                      backgroundColor: returnsDateOption === 'custom' ? 'var(--danger-glow)' : 'var(--bg-secondary)',
                      color: returnsDateOption === 'custom' ? 'var(--danger)' : 'var(--text-primary)',
                      cursor: 'pointer',
                      fontFamily: 'inherit',
                      height: '38px'
                    }}
                  >
                    بازه تاریخ
                  </button>
                </div>

                {/* کنترل‌های تاریخ بسته به نوع انتخاب */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                  {returnsDateOption === 'daily' && (
                    <JalaliDatePicker
                      label="انتخاب تاریخ:"
                      value={returnsFromDate}
                      onChange={(newVal) => {
                        setReturnsFromDate(newVal);
                        setReturnsToDate(newVal);
                      }}
                    />
                  )}

                  {returnsDateOption === 'monthly' && (
                    <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                      <div style={{ flex: 1.5, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>انتخاب ماه:</label>
                        <select
                          className="input-field"
                          value={selectedReturnsMonth}
                          onChange={(e) => setSelectedReturnsMonth(parseInt(e.target.value))}
                          style={{ padding: '6px 8px', fontSize: '13px', height: '36px' }}
                        >
                          {monthList.map(m => (
                            <option key={m.value} value={m.value}>{m.label}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ flex: 1.2, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>سال:</label>
                        <select
                          className="input-field"
                          value={selectedReturnsYear}
                          onChange={(e) => setSelectedReturnsYear(parseInt(e.target.value))}
                          style={{ padding: '6px 8px', fontSize: '13px', height: '36px' }}
                        >
                          {Array.from({ length: 4 }, (_, i) => moment().jYear() - 2 + i).map(y => (
                            <option key={y} value={y}>{y}</option>
                          ))}
                        </select>
                      </div>

                      <div style={{ flex: 1.8, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <span className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>بازه محاسبه شده:</span>
                        <div style={{ 
                          height: '36px', 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'center',
                          backgroundColor: 'var(--bg-primary)',
                          border: '1.5px solid var(--border-color)',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '11.5px',
                          color: 'var(--text-secondary)',
                          fontFamily: 'monospace'
                        }}>
                          از {returnsFromDate.substring(5)} تا {returnsToDate.substring(5)}
                        </div>
                      </div>
                    </div>
                  )}

                  {returnsDateOption === 'custom' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%' }}>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <JalaliDatePicker
                          label="از تاریخ:"
                          value={returnsFromDate}
                          onChange={setReturnsFromDate}
                          align="right"
                        />
                        <JalaliDatePicker
                          label="تا تاریخ:"
                          value={returnsToDate}
                          onChange={setReturnsToDate}
                          align="left"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => {
                    handleFetchReturnsList(returnsFromDate, returnsToDate);
                  }} 
                  disabled={returnsListLoading}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '10px', fontSize: '13.5px', marginTop: '4px', height: '42px', color: '#fff', fontWeight: 'bold' }}
                >
                  {returnsListLoading ? '🔄 در حال بارگیری...' : '📊 اعمال فیلتر تاریخ'}
                </button>
              </div>
            )}

            {/* پنل جستجو و بروزرسانی */}
            <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ fontSize: '11px', fontWeight: '600', color: 'var(--text-secondary)' }}>🧾 لیست مرجوعی‌ها</div>
                  <button
                    onClick={() => handleFetchReturnsList(returnsFromDate, returnsToDate)}
                    disabled={returnsListLoading}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', padding: '2px', display: 'flex', alignItems: 'center' }}
                    title="بروزرسانی لیست"
                  >
                    🔄
                  </button>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {returnsListData.length > 0 ? `${filteredReturnsList.length} مرجوعی` : ''}
                </span>
              </div>

              <div className="search-input-wrapper">
                <input
                  type="text"
                  className="input-field search-input"
                  placeholder="جستجو بر اساس نام مشتری، شماره مرجوعی، فاکتور مرجع..."
                  value={returnsSearchQuery}
                  onChange={(e) => setReturnsSearchQuery(e.target.value)}
                  style={{ fontSize: '12px', padding: '8px 32px 8px 8px' }}
                />
                <span className="search-icon">🔍</span>
              </div>
            </div>

            {/* لیست نتایج مرجوعی‌ها */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px', scrollbarGutter: 'stable' }}>
              {returnsListLoading ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  🔄 در حال دریافت لیست مرجوعی‌ها از سرور...
                </div>
              ) : returnsListError ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                  <div>⚠️ {returnsListError}</div>
                  <button onClick={() => handleFetchReturnsList(returnsFromDate, returnsToDate)} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                </div>
              ) : filteredReturnsList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>
                  {returnsDateOption === 'daily' 
                    ? 'مرجوعی برای امروز یافت نشد. می‌توانید فیلتر تاریخ را برای مشاهده مرجوعی‌های ماه یا بازه دلخواه تغییر دهید.' 
                    : 'مرجوعی در این بازه تاریخی یافت نشد.'}
                </div>
              ) : (
                filteredReturnsList.map((item, idx) => (
                  <div
                    key={idx}
                    className="card clickable-card"
                    onClick={() => handleFetchReturnItemBody(item)}
                    style={{
                      margin: 0,
                      padding: '12px',
                      cursor: 'pointer',
                      borderRight: '4px solid var(--danger)',
                      transition: 'transform 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                      <h4 style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-primary)', flex: 1, textAlign: 'right' }}>
                        {item.title}
                      </h4>
                      <span style={{
                        fontSize: '11px',
                        color: 'var(--danger)',
                        fontFamily: 'monospace',
                        backgroundColor: 'var(--danger-glow)',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        border: '1px solid var(--danger-glow)',
                        marginRight: '8px',
                        whiteSpace: 'nowrap'
                      }}>
                        ش: {item.num}
                      </span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                      <span><strong>تاریخ:</strong> {item.date_insert}</span>
                      <span><strong>کد مشتری:</strong> {item.code_Tafzili}</span>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--text-secondary)', marginBottom: '6px' }}>
                      {item.num_Factor > 0 && <span><strong>فاکتور مرجع:</strong> {item.num_Factor}</span>}
                      {item.elateMarjoo && <span><strong>علت مرجوعی:</strong> <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{item.elateMarjoo}</span></span>}
                    </div>

                    {item.description && (
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '6px' }}>
                        <strong>توضیحات:</strong> {item.description}
                      </div>
                    )}

                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'var(--danger-glow)',
                      padding: '6px 10px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      border: '1px solid var(--danger)'
                    }}>
                      <span style={{ fontWeight: '600', color: 'var(--danger)' }}>مبلغ مرجوعی:</span>
                      <strong style={{ color: 'var(--danger)', fontSize: '13px' }}>
                        {item.totalPrice?.toLocaleString()} ریال
                      </strong>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {/* ۷. لیست چک‌های تایید نشده (unconfirmed-cheques) */}
      {activeReport === 'unconfirmed-cheques' && (
        <>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>

            {/* پنل جستجو و بروزرسانی */}
            <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🟣 لیست چک‌های تایید نشده صیاد</div>
                  <button
                    onClick={handleFetchUnconfirmedCheques}
                    disabled={unconfirmedChequesLoading}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', padding: '2px', display: 'flex', alignItems: 'center' }}
                    title="بروزرسانی لیست"
                  >
                    🔄
                  </button>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {unconfirmedChequesData.length > 0 ? `${filteredChequesList.length} چک` : ''}
                </span>
              </div>

              <div className="search-input-wrapper">
                <input
                  type="text"
                  className="input-field search-input"
                  placeholder="جستجو بر اساس نام مشتری، شماره چک، شناسه صیاد..."
                  value={chequesSearchQuery}
                  onChange={(e) => setChequesSearchQuery(e.target.value)}
                  style={{ fontSize: '12px', padding: '8px 32px 8px 8px' }}
                />
                <span className="search-icon">🔍</span>
              </div>
            </div>

            {/* لیست چک‌ها */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px', scrollbarGutter: 'stable' }}>
              {unconfirmedChequesLoading ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  🔄 در حال دریافت چک‌ها از سرور...
                </div>
              ) : unconfirmedChequesError ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                  <div>⚠️ {unconfirmedChequesError}</div>
                  <button onClick={handleFetchUnconfirmedCheques} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                </div>
              ) : filteredChequesList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>چک تایید نشده‌ای یافت نشد.</div>
              ) : (
                filteredChequesList.map((item, idx) => (
                  <div
                    key={idx}
                    className="card"
                    style={{
                      margin: 0,
                      padding: '12px',
                      borderRight: '4px solid #8b5cf6', // بنفش
                      backgroundColor: 'var(--bg-secondary)',
                      boxShadow: 'var(--shadow-sm)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    {/* ردیف اول: نام مشتری */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', flex: 1, textAlign: 'right', margin: 0 }}>
                        {item.title}
                      </h4>
                      <span style={{
                        fontSize: '10px',
                        color: '#8b5cf6',
                        backgroundColor: 'rgba(139, 92, 246, 0.08)',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        border: '1px solid rgba(139, 92, 246, 0.15)',
                        marginRight: '8px',
                        fontFamily: 'monospace',
                        whiteSpace: 'nowrap'
                      }}>
                        کد: {item.code_Tafzili}
                      </span>
                    </div>

                    {/* ردیف دوم: اطلاعات چک */}
                    <div style={{ 
                      display: 'grid', 
                      gridTemplateColumns: '1fr 1fr', 
                      gap: '8px', 
                      fontSize: '11.5px', 
                      color: 'var(--text-secondary)',
                      backgroundColor: 'var(--bg-primary)',
                      padding: '8px 10px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)'
                    }}>
                      <div><strong>شماره چک:</strong> <span style={{ fontFamily: 'monospace' }}>{item.shomare_Check}</span></div>
                      <div><strong>سررسید:</strong> <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{item.date_Sarresid}</span></div>
                    </div>

                    {/* ردیف سوم: شناسه صیاد */}
                    {item.shomare_sayadi && (
                      <div style={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        backgroundColor: 'rgba(139, 92, 246, 0.04)',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        border: '1px dashed rgba(139, 92, 246, 0.2)'
                      }}>
                        <span style={{ color: 'var(--text-secondary)', fontWeight: '600' }}>🆔 شناسه صیاد:</span>
                        <strong style={{ fontFamily: 'monospace', letterSpacing: '2px', color: '#8b5cf6', fontSize: '12px' }}>
                          {item.shomare_sayadi}
                        </strong>
                      </div>
                    )}

                    {/* ردیف چهارم: بازاریاب ثبت کننده */}
                    {(item.title_bazaryab || item.code_bazaryab) && (
                      <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', gap: '4px' }}>
                        <span>👤 <strong>بازاریاب:</strong></span>
                        <span>{item.title_bazaryab} ({item.code_bazaryab})</span>
                      </div>
                    )}

                    {/* ردیف پنجم: جزئیات بانک / وضعیت ثبت */}
                    {item.description_Bank_registered && (
                      <div style={{ 
                        fontSize: '11px', 
                        color: 'var(--text-secondary)', 
                        padding: '6px', 
                        backgroundColor: 'var(--bg-primary)', 
                        borderRadius: '4px',
                        borderLeft: '2px solid var(--text-muted)'
                      }}>
                        <strong>توضیحات بانک:</strong> {item.description_Bank_registered}
                      </div>
                    )}

                    {/* ردیف ششم: مبلغ چک */}
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'rgba(139, 92, 246, 0.08)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      border: '1px solid rgba(139, 92, 246, 0.2)'
                    }}>
                      <span style={{ fontWeight: '600', color: '#8b5cf6' }}>مبلغ چک:</span>
                      <strong style={{ color: '#8b5cf6', fontSize: '14px', fontWeight: '800' }}>
                        {item.mablagh?.toLocaleString()} ریال
                      </strong>
                    </div>

                  </div>
                ))
              )}
            </div>

          </div>
        </>
      )}

      {/* ۸. گزارش سفارشات ثبت شده روی سرور (order-reports) */}
      {activeReport === 'order-reports' && (
        <>
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>
            
            {/* پنل فیلترها (collapsible) */}
            {isOrderReportsFilterCollapsed ? (
              <div
                onClick={() => setIsOrderReportsFilterCollapsed(false)}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  margin: 0,
                  cursor: 'pointer',
                  backgroundColor: 'var(--bg-secondary)',
                  borderRight: '4px solid var(--primary)',
                  borderRadius: 'var(--radius-sm)',
                  boxShadow: 'var(--shadow-sm)',
                  flexShrink: 0
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', color: 'var(--text-primary)' }}>
                  <span>📅</span>
                  <strong>
                    بازه گزارش: از {orderReportsFromDate} تا {orderReportsToDate}
                    {selectedVisitorCode && ` | بازاریاب: ${visitorsList.find(v => v.visitorCode === selectedVisitorCode)?.visitorName || selectedVisitorCode}`}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsOrderReportsFilterCollapsed(false);
                  }}
                  className="btn btn-outline"
                  style={{ padding: '4px 10px', fontSize: '11px', height: '28px', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  ✏️ تغییر فیلتر
                </button>
              </div>
            ) : (
              <div className="card" style={{ padding: '14px', margin: 0, display: 'flex', flexDirection: 'column', gap: '10px', flexShrink: 0, position: 'relative', zIndex: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🔍 فیلتر سفارشات سرور</span>
                  <button
                    type="button"
                    onClick={() => setIsOrderReportsFilterCollapsed(true)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--primary)',
                      fontSize: '11.5px',
                      fontWeight: 'bold',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '2px'
                    }}
                  >
                    🔼 بستن فیلتر
                  </button>
                </div>

                {/* انتخاب تاریخ */}
                <div style={{ display: 'flex', gap: '10px' }}>
                  <JalaliDatePicker
                    label="از تاریخ"
                    value={orderReportsFromDate}
                    onChange={setOrderReportsFromDate}
                    align="right"
                  />
                  <JalaliDatePicker
                    label="تا تاریخ"
                    value={orderReportsToDate}
                    onChange={setOrderReportsToDate}
                    align="left"
                  />
                </div>

                {/* انتخاب بازاریاب */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>انتخاب بازاریاب</label>
                  <select
                    className="input-field"
                    value={selectedVisitorCode}
                    onChange={(e) => setSelectedVisitorCode(e.target.value)}
                    style={{ width: '100%', padding: '8px', fontSize: '12.5px', height: '38px' }}
                  >
                    <option value="">همه بازاریاب‌ها</option>
                    {visitorsList.map(visitor => (
                      <option key={visitor.visitorCode} value={visitor.visitorCode}>
                        {visitor.visitorName} ({visitor.visitorCode})
                      </option>
                    ))}
                  </select>
                </div>

                {/* دکمه اعمال فیلتر */}
                <button
                  type="button"
                  onClick={() => {
                    handleFetchOrderReports();
                    setIsOrderReportsFilterCollapsed(true);
                  }}
                  className="btn btn-primary"
                  style={{ width: '100%', padding: '10px', fontSize: '13px', fontWeight: 'bold', height: '40px', marginTop: '4px' }}
                >
                  نمایش گزارش
                </button>
              </div>
            )}

            {/* کادر جستجو در لیست نتایج */}
            <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ fontSize: '11.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>📋 لیست سفارشات ثبت شده روی سرور</div>
                  <button
                    onClick={() => handleFetchOrderReports()}
                    disabled={orderReportsLoading}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px', padding: '2px', display: 'flex', alignItems: 'center' }}
                    title="بروزرسانی لیست"
                  >
                    🔄
                  </button>
                </div>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {orderReportsData.length > 0 ? `${filteredOrderReportsList.length} سفارش` : ''}
                </span>
              </div>

              <div className="search-input-wrapper">
                <input
                  type="text"
                  className="input-field search-input"
                  placeholder="جستجو بر اساس مشتری، بازاریاب، شماره سفارش..."
                  value={orderReportsSearchQuery}
                  onChange={(e) => setOrderReportsSearchQuery(e.target.value)}
                  style={{ fontSize: '12px', padding: '8px 32px 8px 8px' }}
                />
                <span className="search-icon">🔍</span>
              </div>
            </div>

            {/* لیست نتایج */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px', scrollbarGutter: 'stable' }}>
              {orderReportsLoading ? (
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                  🔄 در حال دریافت گزارش سفارشات از سرور...
                </div>
              ) : orderReportsError ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                  <div>⚠️ {orderReportsError}</div>
                  <button onClick={() => handleFetchOrderReports()} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
                </div>
              ) : filteredOrderReportsList.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>سفارشی یافت نشد.</div>
              ) : (
                filteredOrderReportsList.map((item, idx) => (
                  <div
                    key={idx}
                    className="card"
                    style={{
                      margin: 0,
                      padding: '12px',
                      borderRight: '4px solid var(--primary)',
                      backgroundColor: 'var(--bg-secondary)',
                      boxShadow: 'var(--shadow-sm)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}
                  >
                    {/* ردیف اول: شماره و تاریخ سفارش */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '11.5px' }}>
                      <span style={{ color: 'var(--text-secondary)' }}>
                        <strong>شماره سرور:</strong> <span style={{ fontFamily: 'monospace', fontSize: '13px', color: 'var(--primary)', fontWeight: 'bold' }}>{item.num_a}</span>
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                        📅 {item.orderDate}
                      </span>
                    </div>

                    {/* اطلاعات مشتری و بازاریاب */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px' }}>
                      <div>
                        <strong style={{ color: 'var(--text-secondary)' }}>مشتری:</strong>{' '}
                        <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{item.customerTitle}</span>{' '}
                        <span style={{ color: 'var(--text-muted)', fontSize: '10.5px', fontFamily: 'monospace' }}>({item.customerCode})</span>
                      </div>
                      <div>
                        <strong style={{ color: 'var(--text-secondary)' }}>بازاریاب:</strong>{' '}
                        <span style={{ color: 'var(--text-primary)' }}>{item.visitorTitle}</span>{' '}
                        <span style={{ color: 'var(--text-muted)', fontSize: '10.5px', fontFamily: 'monospace' }}>({item.visitorCode})</span>
                      </div>
                      {item.sharhOrder && (
                        <div style={{ color: 'var(--text-secondary)', fontSize: '11.5px', backgroundColor: 'var(--bg-primary)', padding: '6px 8px', borderRadius: '4px', borderRight: '2px solid var(--border-color)' }}>
                          <strong>شرح:</strong> {item.sharhOrder}
                        </div>
                      )}
                    </div>

                    {/* گرید وضعیت‌های تایید و فاکتور */}
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: '6px',
                      fontSize: '10.5px',
                      textAlign: 'center',
                      backgroundColor: 'var(--bg-primary)',
                      padding: '8px 4px',
                      borderRadius: '8px',
                      border: '1px solid var(--border-color)',
                      marginTop: '4px'
                    }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', borderLeft: '1px solid var(--border-color)' }}>
                        <span style={{ color: 'var(--text-muted)' }}>تایید سرپرست</span>
                        {item.taeedSarparast === 1 ? (
                          <span style={{ color: '#10b981', fontSize: '14px', fontWeight: 'bold' }}>✅</span>
                        ) : item.taeedSarparast === 2 ? (
                          <span style={{ color: '#ef4444', fontSize: '14px', fontWeight: 'bold' }}>❌</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>➖</span>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', borderLeft: '1px solid var(--border-color)' }}>
                        <span style={{ color: 'var(--text-muted)' }}>مدیر فروش</span>
                        {item.taeedModirFroosh === 1 ? (
                          <span style={{ color: '#10b981', fontSize: '14px', fontWeight: 'bold' }}>✅</span>
                        ) : item.taeedModirFroosh === 2 ? (
                          <span style={{ color: '#ef4444', fontSize: '14px', fontWeight: 'bold' }}>❌</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>➖</span>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', borderLeft: '1px solid var(--border-color)' }}>
                        <span style={{ color: 'var(--text-muted)' }}>شماره فاکتور</span>
                        {item.invoiceNumber ? (
                          <span style={{ color: 'var(--primary)', fontFamily: 'monospace', fontWeight: 'bold', fontSize: '12px' }}>{item.invoiceNumber}</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>➖</span>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                        <span style={{ color: 'var(--text-muted)' }}>شماره حواله</span>
                        {item.shomareHavale ? (
                          <span style={{ color: 'var(--primary)', fontFamily: 'monospace', fontWeight: 'bold', fontSize: '12px' }}>{item.shomareHavale}</span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>➖</span>
                        )}
                      </div>
                    </div>

                    {/* علت عدم تایید / توضیحات تکمیلی */}
                    {item.sharh && (
                      <div style={{
                        marginTop: '4px',
                        fontSize: '11px',
                        color: '#ef4444',
                        backgroundColor: 'rgba(239, 68, 68, 0.06)',
                        padding: '6px 10px',
                        borderRadius: '6px',
                        border: '1px dashed rgba(239, 68, 68, 0.2)'
                      }}>
                        ⚠️ <strong>توضیحات سرور:</strong> {item.sharh}
                      </div>
                    )}

                  </div>
                ))
              )}
            </div>

          </div>
        </>
      )}
      {/* ۹. تایید سرپرست (supervisor-approval) */}
      {activeReport === 'supervisor-approval' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>
          {/* کادر فیلتر و جستجو */}
          <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🕵️ سفارشات منتظر تایید سرپرست</span>
                <button
                  onClick={handleFetchSupervisorOrders}
                  disabled={supervisorLoading}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px' }}
                  title="بروزرسانی"
                >
                  🔄
                </button>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {filteredSupervisorOrders.length} سفارش
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="search-input-wrapper" style={{ flex: 1, margin: 0 }}>
                <input
                  type="text"
                  className="input-field search-input"
                  placeholder="جستجو بر اساس مشتری، بازاریاب، شماره..."
                  value={supervisorSearchQuery}
                  onChange={(e) => setSupervisorSearchQuery(e.target.value)}
                  style={{ fontSize: '12px', padding: '8px 32px 8px 8px', height: '38px' }}
                />
                <span className="search-icon">🔍</span>
              </div>
              
              <select
                className="input-field"
                value={supervisorSortBy}
                onChange={(e) => setSupervisorSortBy(e.target.value)}
                style={{ width: '130px', fontSize: '12px', padding: '4px 8px', height: '38px' }}
              >
                <option value="date-desc">تاریخ (جدید به قدیم)</option>
                <option value="date-asc">تاریخ (قدیم به جدید)</option>
                <option value="customer-asc">مشتری (الفبا)</option>
                <option value="customer-desc">مشتری (عکس الفبا)</option>
                <option value="num-desc">شماره سفارش (نزولی)</option>
                <option value="num-asc">شماره سفارش (صعودی)</option>
              </select>
            </div>
          </div>

          {/* لیست سفارشات */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px' }}>
            {supervisorLoading && supervisorOrders.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                🔄 در حال دریافت اطلاعات...
              </div>
            ) : supervisorError ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                <div>⚠️ {supervisorError}</div>
                <button onClick={handleFetchSupervisorOrders} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
              </div>
            ) : filteredSupervisorOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>سفارش منتظر تاییدی یافت نشد.</div>
            ) : (
              filteredSupervisorOrders.map((item, idx) => (
                <div
                  key={idx}
                  className="card"
                  style={{
                    margin: 0,
                    padding: '14px',
                    borderRight: '4px solid #f59e0b', // نارنجی
                    backgroundColor: 'var(--bg-secondary)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  {/* هدر کارت */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                    <span><strong>سفارش سرور:</strong> <strong style={{ color: 'var(--primary)', fontFamily: 'monospace', fontSize: '13px' }}>{item.num_a}</strong></span>
                    <span style={{ color: 'var(--text-muted)' }}>📅 {item.date_insert}</span>
                  </div>

                  {/* بدنه اطلاعات */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                    <div>
                      <strong style={{ color: 'var(--text-secondary)' }}>👤 بازاریاب:</strong>{' '}
                      <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{item.title_bazaryab}</span>{' '}
                      <span style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace' }}>({item.code_bazaryab})</span>
                    </div>
                    <div>
                      <strong style={{ color: 'var(--text-secondary)' }}>🏪 مشتری:</strong>{' '}
                      <span style={{ color: 'var(--text-primary)', fontWeight: '700' }}>{item.title}</span>{' '}
                      <span style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace' }}>({item.code_tafzili})</span>
                    </div>
                    {item.name_tasvie && (
                      <div>
                        <strong style={{ color: 'var(--text-secondary)' }}>🤝 تسویه:</strong>{' '}
                        <span style={{ color: 'var(--text-primary)' }}>{item.name_tasvie}</span>
                      </div>
                    )}
                    {item.dateTimeErsal && (
                      <div>
                        <strong style={{ color: 'var(--text-secondary)' }}>⏰ زمان ارسال:</strong>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>{item.dateTimeErsal}</span>
                      </div>
                    )}
                  </div>

                  {/* توضیحات و ویرایش */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>توضیحات سفارش:</label>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input
                        type="text"
                        className="input-field"
                        value={item.description || ''}
                        onChange={(e) => handleSupervisorDescriptionChange(item.num_a, e.target.value)}
                        style={{ flex: 1, height: '36px', fontSize: '12.5px', margin: 0, padding: '4px 8px' }}
                      />
                      <button
                        onClick={() => handleUpdateSupervisorDescription(item)}
                        className="btn btn-outline"
                        style={{ height: '36px', padding: '0 10px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}
                        title="ثبت توضیحات"
                      >
                        💾 ثبت
                      </button>
                    </div>
                  </div>

                  {/* مبلغ نهایی */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-primary)',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>مبلغ کل خالص:</span>
                    <strong style={{ color: 'var(--primary)', fontSize: '14.5px', fontWeight: '800' }}>
                      {item.price_total_khales?.toLocaleString()} ریال
                    </strong>
                  </div>

                  {/* ردیف دکمه‌های عملیاتی */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginTop: '4px' }}>
                    <button
                      onClick={() => {
                        sessionStorage.setItem('pre_selected_customer', JSON.stringify({ codeTafzil: item.code_tafzili, title: item.title, address: item.address, tel: item.tel }));
                        sessionStorage.setItem('report_mode', 'invoice');
                        setActiveReport('customer-balance');
                      }}
                      className="btn btn-outline"
                      style={{ padding: '6px 2px', fontSize: '10.5px', height: '36px', fontWeight: 'bold' }}
                    >
                      🧾 صورت‌حساب
                    </button>
                    
                    <button
                      onClick={() => toggleSupervisorOrderExpanded(item.num_a)}
                      className="btn btn-outline"
                      style={{ padding: '6px 2px', fontSize: '10.5px', height: '36px', fontWeight: 'bold', border: expandedSupervisorOrders.includes(item.num_a) ? '1px solid var(--primary)' : '1px solid var(--border-color)' }}
                    >
                      {expandedSupervisorOrders.includes(item.num_a) ? '🔼 بستن اقلام' : '🛍️ اقلام سفارش'}
                    </button>

                    <button
                      onClick={() => handleConfirmSupervisorOrder(item, 1)}
                      className="btn"
                      style={{ backgroundColor: '#10b981', color: 'white', padding: '6px 2px', fontSize: '11px', height: '36px', fontWeight: 'bold' }}
                    >
                      ✅ تایید
                    </button>

                    <button
                      onClick={() => handleConfirmSupervisorOrder(item, 2)}
                      className="btn"
                      style={{ backgroundColor: '#ef4444', color: 'white', padding: '6px 2px', fontSize: '11px', height: '36px', fontWeight: 'bold' }}
                    >
                      ❌ عدم تایید
                    </button>
                  </div>

                  {/* جزئیات اقلام سفارش در صورت باز بودن */}
                  {expandedSupervisorOrders.includes(item.num_a) && (
                    <div style={{
                      marginTop: '8px',
                      padding: '10px',
                      backgroundColor: 'var(--bg-primary)',
                      borderRadius: '8px',
                      border: '1px dashed var(--border-color)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      <div style={{ fontSize: '11.5px', fontWeight: 'bold', borderBottom: '1.5px solid var(--border-color)', paddingBottom: '4px', color: 'var(--text-secondary)' }}>
                        🛍️ اقلام درخواست فروش
                      </div>
                      
                      {supervisorItemsLoading[item.num_a] ? (
                        <div style={{ textAlign: 'center', padding: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
                          🔄 در حال بارگذاری اقلام...
                        </div>
                      ) : !supervisorOrderItems[item.num_a] || supervisorOrderItems[item.num_a].length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
                          قلمی یافت نشد.
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {supervisorOrderItems[item.num_a].map((prod, pIdx) => (
                            <div key={pIdx} style={{
                              padding: '8px',
                              backgroundColor: 'var(--bg-secondary)',
                              borderRadius: '6px',
                              border: '1px solid var(--border-color)',
                              fontSize: '11.5px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '4px'
                            }}>
                              <div style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>
                                {pIdx + 1}. {prod.productName}
                              </div>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px', color: 'var(--text-secondary)', fontSize: '11px', borderBottom: '1px dashed var(--border-color)', paddingBottom: '4px' }}>
                                <div><strong>کارتن/تعداد:</strong> {prod.qty}</div>
                                <div><strong>جزء:</strong> {prod.joz}</div>
                                <div><strong>تعداد کل:</strong> {prod.meghdar}</div>
                              </div>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', color: 'var(--text-secondary)', fontSize: '11px' }}>
                                <div><strong>فی پایه:</strong> {prod.fi?.toLocaleString()}</div>
                                <div><strong>قیمت پیشنهادی:</strong> {prod.offerPrice?.toLocaleString()}</div>
                                <div><strong>مبلغ خام:</strong> {prod.price?.toLocaleString()}</div>
                                <div><strong>تخفیف:</strong> {prod.discount?.toLocaleString()}</div>
                                <div><strong>عوارض/مالیات:</strong> {prod.avarez?.toLocaleString()}</div>
                                <div><strong>مبلغ نهایی:</strong> <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{prod.priceTotal?.toLocaleString()}</span></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ۱۰. تایید مدیر فروش (manager-approval) */}
      {activeReport === 'manager-approval' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>
          {/* کادر فیلتر و جستجو */}
          <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>👑 سفارشات منتظر تایید مدیر فروش</span>
                <button
                  onClick={handleFetchManagerOrders}
                  disabled={managerLoading}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px' }}
                  title="بروزرسانی"
                >
                  🔄
                </button>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {filteredManagerOrders.length} سفارش
              </span>
            </div>
            
            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="search-input-wrapper" style={{ flex: 1, margin: 0 }}>
                <input
                  type="text"
                  className="input-field search-input"
                  placeholder="جستجو بر اساس مشتری، بازاریاب، شماره..."
                  value={managerSearchQuery}
                  onChange={(e) => setManagerSearchQuery(e.target.value)}
                  style={{ fontSize: '12px', padding: '8px 32px 8px 8px', height: '38px' }}
                />
                <span className="search-icon">🔍</span>
              </div>
              
              <select
                className="input-field"
                value={managerSortBy}
                onChange={(e) => setManagerSortBy(e.target.value)}
                style={{ width: '130px', fontSize: '12px', padding: '4px 8px', height: '38px' }}
              >
                <option value="date-desc">تاریخ (جدید به قدیم)</option>
                <option value="date-asc">تاریخ (قدیم به جدید)</option>
                <option value="customer-asc">مشتری (الفبا)</option>
                <option value="customer-desc">مشتری (عکس الفبا)</option>
                <option value="num-desc">شماره سفارش (نزولی)</option>
                <option value="num-asc">شماره سفارش (صعودی)</option>
              </select>
            </div>
          </div>

          {/* لیست سفارشات */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px' }}>
            {managerLoading && managerOrders.length === 0 ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                🔄 در حال دریافت اطلاعات...
              </div>
            ) : managerError ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                <div>⚠️ {managerError}</div>
                <button onClick={handleFetchManagerOrders} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
              </div>
            ) : filteredManagerOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>سفارش منتظر تاییدی یافت نشد.</div>
            ) : (
              filteredManagerOrders.map((item, idx) => (
                <div
                  key={idx}
                  className="card"
                  style={{
                    margin: 0,
                    padding: '14px',
                    borderRight: '4px solid #8b5cf6', // بنفش
                    backgroundColor: 'var(--bg-secondary)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px'
                  }}
                >
                  {/* هدر کارت */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                    <span><strong>سفارش سرور:</strong> <strong style={{ color: 'var(--primary)', fontFamily: 'monospace', fontSize: '13px' }}>{item.num_a}</strong></span>
                    <span style={{ color: 'var(--text-muted)' }}>📅 {item.date_insert}</span>
                  </div>

                  {/* بدنه اطلاعات */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                    <div>
                      <strong style={{ color: 'var(--text-secondary)' }}>👤 بازاریاب:</strong>{' '}
                      <span style={{ color: 'var(--text-primary)', fontWeight: '600' }}>{item.title_bazaryab}</span>{' '}
                      <span style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace' }}>({item.code_bazaryab})</span>
                    </div>
                    {item.title_sarparast && (
                      <div>
                        <strong style={{ color: 'var(--text-secondary)' }}>👮 سرپرست:</strong>{' '}
                        <span style={{ color: 'var(--text-primary)' }}>{item.title_sarparast}</span>{' '}
                        <span style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace' }}>({item.userCode})</span>
                      </div>
                    )}
                    <div>
                      <strong style={{ color: 'var(--text-secondary)' }}>🏪 مشتری:</strong>{' '}
                      <span style={{ color: 'var(--text-primary)', fontWeight: '700' }}>{item.title}</span>{' '}
                      <span style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace' }}>({item.code_tafzili})</span>
                    </div>
                    {item.name_tasvie && (
                      <div>
                        <strong style={{ color: 'var(--text-secondary)' }}>🤝 تسویه:</strong>{' '}
                        <span style={{ color: 'var(--text-primary)' }}>{item.name_tasvie}</span>
                      </div>
                    )}
                    {item.dateTimeErsal && (
                      <div>
                        <strong style={{ color: 'var(--text-secondary)' }}>⏰ زمان ارسال:</strong>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>{item.dateTimeErsal}</span>
                      </div>
                    )}
                    {item.dateTaeed && (
                      <div>
                        <strong style={{ color: 'var(--text-secondary)' }}>✅ زمان تایید سرپرست:</strong>{' '}
                        <span style={{ color: 'var(--text-muted)' }}>{item.dateTaeed}</span>
                      </div>
                    )}
                  </div>

                  {/* توضیحات و ویرایش */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label className="input-label" style={{ fontSize: '11px', fontWeight: 'bold' }}>توضیحات سفارش:</label>
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      <input
                        type="text"
                        className="input-field"
                        value={item.description || ''}
                        onChange={(e) => handleManagerDescriptionChange(item.num_a, e.target.value)}
                        style={{ flex: 1, height: '36px', fontSize: '12.5px', margin: 0, padding: '4px 8px' }}
                      />
                      <button
                        onClick={() => handleUpdateManagerDescription(item)}
                        className="btn btn-outline"
                        style={{ height: '36px', padding: '0 10px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '4px' }}
                        title="ثبت توضیحات"
                      >
                        💾 ثبت
                      </button>
                    </div>
                  </div>

                  {/* مبلغ نهایی */}
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-primary)',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    fontSize: '12.5px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <span style={{ fontWeight: '600', color: 'var(--text-secondary)' }}>مبلغ کل خالص:</span>
                    <strong style={{ color: 'var(--primary)', fontSize: '14.5px', fontWeight: '800' }}>
                      {item.price_total_khales?.toLocaleString()} ریال
                    </strong>
                  </div>

                  {/* ردیف دکمه‌های عملیاتی */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginTop: '4px' }}>
                    <button
                      onClick={() => {
                        sessionStorage.setItem('pre_selected_customer', JSON.stringify({ codeTafzil: item.code_tafzili, title: item.title, address: item.address, tel: item.tel }));
                        sessionStorage.setItem('report_mode', 'invoice');
                        setActiveReport('customer-balance');
                      }}
                      className="btn btn-outline"
                      style={{ padding: '6px 2px', fontSize: '10.5px', height: '36px', fontWeight: 'bold' }}
                    >
                      🧾 صورت‌حساب
                    </button>
                    
                    <button
                      onClick={() => toggleManagerOrderExpanded(item.num_a)}
                      className="btn btn-outline"
                      style={{ padding: '6px 2px', fontSize: '10.5px', height: '36px', fontWeight: 'bold', border: expandedManagerOrders.includes(item.num_a) ? '1px solid var(--primary)' : '1px solid var(--border-color)' }}
                    >
                      {expandedManagerOrders.includes(item.num_a) ? '🔼 بستن اقلام' : '🛍️ اقلام سفارش'}
                    </button>

                    <button
                      onClick={() => handleConfirmManagerOrder(item, 1)}
                      className="btn"
                      style={{ backgroundColor: '#10b981', color: 'white', padding: '6px 2px', fontSize: '11px', height: '36px', fontWeight: 'bold' }}
                    >
                      ✅ تایید
                    </button>

                    <button
                      onClick={() => handleConfirmManagerOrder(item, 2)}
                      className="btn"
                      style={{ backgroundColor: '#ef4444', color: 'white', padding: '6px 2px', fontSize: '11px', height: '36px', fontWeight: 'bold' }}
                    >
                      ❌ عدم تایید
                    </button>
                  </div>

                  {/* جزئیات اقلام سفارش در صورت باز بودن */}
                  {expandedManagerOrders.includes(item.num_a) && (
                    <div style={{
                      marginTop: '8px',
                      padding: '10px',
                      backgroundColor: 'var(--bg-primary)',
                      borderRadius: '8px',
                      border: '1px dashed var(--border-color)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      <div style={{ fontSize: '11.5px', fontWeight: 'bold', borderBottom: '1.5px solid var(--border-color)', paddingBottom: '4px', color: 'var(--text-secondary)' }}>
                        🛍️ اقلام درخواست فروش
                      </div>
                      
                      {managerItemsLoading[item.num_a] ? (
                        <div style={{ textAlign: 'center', padding: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
                          🔄 در حال بارگذاری اقلام...
                        </div>
                      ) : !managerOrderItems[item.num_a] || managerOrderItems[item.num_a].length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '10px', fontSize: '11px', color: 'var(--text-muted)' }}>
                          قلمی یافت نشد.
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {managerOrderItems[item.num_a].map((prod, pIdx) => (
                            <div key={pIdx} style={{
                              padding: '8px',
                              backgroundColor: 'var(--bg-secondary)',
                              borderRadius: '6px',
                              border: '1px solid var(--border-color)',
                              fontSize: '11.5px',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '4px'
                            }}>
                              <div style={{ color: 'var(--text-primary)', fontWeight: 'bold' }}>
                                {pIdx + 1}. {prod.productName}
                              </div>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '4px', color: 'var(--text-secondary)', fontSize: '11px', borderBottom: '1px dashed var(--border-color)', paddingBottom: '4px' }}>
                                <div><strong>کارتن/تعداد:</strong> {prod.qty}</div>
                                <div><strong>جزء:</strong> {prod.joz}</div>
                                <div><strong>تعداد کل:</strong> {prod.meghdar}</div>
                              </div>
                              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px', color: 'var(--text-secondary)', fontSize: '11px' }}>
                                <div><strong>فی پایه:</strong> {prod.fi?.toLocaleString()}</div>
                                <div><strong>قیمت پیشنهادی:</strong> {prod.offerPrice?.toLocaleString()}</div>
                                <div><strong>مبلغ خام:</strong> {prod.price?.toLocaleString()}</div>
                                <div><strong>تخفیف:</strong> {prod.discount?.toLocaleString()}</div>
                                <div><strong>عوارض/مالیات:</strong> {prod.avarez?.toLocaleString()}</div>
                                <div><strong>مبلغ نهایی:</strong> <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{prod.priceTotal?.toLocaleString()}</span></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ۱۱. اعلامیه چک برگشتی (returned-cheques) */}
      {activeReport === 'returned-cheques' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>
          {/* کادر جستجو و فیلتر */}
          <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>💔 اعلامیه چک‌های برگشتی</span>
                <button
                  onClick={handleFetchCheques}
                  disabled={chequesLoading}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '12px' }}
                  title="بروزرسانی"
                >
                  🔄
                </button>
              </div>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                {filteredCheques.length} چک برگشتی
              </span>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="search-input-wrapper" style={{ flex: 1, margin: 0 }}>
                <input
                  type="text"
                  className="input-field search-input"
                  placeholder="جستجو بر اساس مشتری، کد حساب، شماره چک..."
                  value={returnedChequesSearchQuery}
                  onChange={(e) => setReturnedChequesSearchQuery(e.target.value)}
                  style={{ fontSize: '12px', padding: '8px 32px 8px 8px', height: '38px' }}
                />
                <span className="search-icon">🔍</span>
              </div>
              
              <select
                className="input-field"
                value={chequesSortBy}
                onChange={(e) => setChequesSortBy(e.target.value)}
                style={{ width: '130px', fontSize: '12px', padding: '4px 8px', height: '38px' }}
              >
                <option value="customer-asc">نام مشتری (الفبا)</option>
                <option value="customer-desc">نام مشتری (عکس الفبا)</option>
                <option value="code-asc">کد مشتری (صعودی)</option>
                <option value="code-desc">کد مشتری (نزولی)</option>
              </select>
            </div>
          </div>

          {/* لیست چک‌های برگشتی */}
          <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', padding: '2px' }}>
            {chequesLoading ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                🔄 در حال دریافت اطلاعات...
              </div>
            ) : chequesError ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                <div>⚠️ {chequesError}</div>
                <button onClick={handleFetchCheques} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
              </div>
            ) : filteredCheques.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>چک برگشتی یافت نشد.</div>
            ) : (
              filteredCheques.map((item, idx) => (
                <div
                  key={idx}
                  className="card"
                  style={{
                    margin: 0,
                    padding: '12px',
                    borderRight: '4px solid #ef4444', // قرمز
                    backgroundColor: 'var(--bg-secondary)',
                    boxShadow: 'var(--shadow-sm)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  {/* ردیف اول: نام مشتری */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <h4 style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-primary)', flex: 1, textAlign: 'right', margin: 0 }}>
                      {item.title}
                    </h4>
                    <span style={{
                      fontSize: '10px',
                      color: '#ef4444',
                      backgroundColor: 'rgba(239, 68, 68, 0.08)',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      border: '1px solid rgba(239, 68, 68, 0.15)',
                      marginRight: '8px',
                      fontFamily: 'monospace',
                      whiteSpace: 'nowrap'
                    }}>
                      کد: {item.code_Tafzili}
                    </span>
                  </div>

                  {/* ردیف دوم: اطلاعات بازاریاب */}
                  {item.title_bazaryab && (
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                      👤 <strong>بازاریاب:</strong> {item.title_bazaryab}
                    </div>
                  )}

                  {/* ردیف سوم: اطلاعات چک */}
                  <div style={{ 
                    display: 'grid', 
                    gridTemplateColumns: '1fr 1fr', 
                    gap: '8px', 
                    fontSize: '11.5px', 
                    color: 'var(--text-secondary)',
                    backgroundColor: 'var(--bg-primary)',
                    padding: '8px 10px',
                    borderRadius: '8px',
                    border: '1px solid var(--border-color)'
                  }}>
                    <div><strong>شماره چک:</strong> <span style={{ fontFamily: 'monospace' }}>{item.shomare_Check}</span></div>
                    <div><strong>سررسید:</strong> <span style={{ color: 'var(--danger)', fontWeight: 'bold' }}>{item.date_Sarresid}</span></div>
                  </div>

                  {/* ردیف چهارم: توضیحات */}
                  {item.description_Bank_registered && (
                    <div style={{ 
                      fontSize: '11px', 
                      color: 'var(--text-secondary)', 
                      padding: '6px', 
                      backgroundColor: 'var(--bg-primary)', 
                      borderRadius: '4px',
                      borderRight: '2px solid var(--text-muted)'
                    }}>
                      <strong>توضیحات بانک:</strong> {item.description_Bank_registered}
                    </div>
                  )}

                  {/* ردیف پنجم: وضعیت سوختی و مبلغ */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                    <div>
                      {item.sookhti && (
                        <span style={{
                          backgroundColor: 'rgba(239, 68, 68, 0.15)',
                          color: '#ef4444',
                          padding: '4px 10px',
                          borderRadius: '4px',
                          fontSize: '11px',
                          fontWeight: 'bold',
                          border: '1.5px solid #ef4444'
                        }}>
                          🚨 چک سوختی
                        </span>
                      )}
                    </div>

                    <div style={{
                      backgroundColor: 'rgba(239, 68, 68, 0.08)',
                      padding: '6px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}>
                      <span style={{ fontWeight: '600', color: '#ef4444' }}>مبلغ چک:</span>
                      <strong style={{ color: '#ef4444', fontSize: '13.5px', fontWeight: '800' }}>
                        {item.mablagh?.toLocaleString()} ریال
                      </strong>
                    </div>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* ۱۲. لیست قیمت (price-list) */}
      {activeReport === 'price-list' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px' }}>
          {/* کادر فیلترهای دفترچه قیمت و جستجو */}
          <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🏷️ مشاهده قیمت کالاها</span>
              <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                تاریخ: {moment().format('jYYYY/jMM/jDD')}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label className="input-label" style={{ fontSize: '10px', fontWeight: 'bold', marginBottom: 0 }}>دسته بندی قیمت (دفتر):</label>
                <select
                  className="input-field"
                  value={selectedDaftarId}
                  onChange={(e) => setSelectedDaftarId(e.target.value)}
                  style={{ width: '100%', fontSize: '12px', padding: '6px', height: '36px', margin: 0 }}
                >
                  <option value="">انتخاب دفتر قیمت...</option>
                  {dafater.map(d => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label className="input-label" style={{ fontSize: '10px', fontWeight: 'bold', marginBottom: 0 }}>خروجی چاپی:</label>
                <button
                  onClick={() => window.print()}
                  className="btn btn-primary"
                  style={{ height: '36px', width: '100%', fontSize: '12px', fontWeight: 'bold', margin: 0, padding: 0 }}
                >
                  🖨️ چاپ / PDF لیست
                </button>
              </div>
            </div>

            <div className="search-input-wrapper" style={{ margin: 0 }}>
              <input
                type="text"
                className="input-field search-input"
                placeholder="جستجو بر اساس نام یا کد کالا..."
                value={priceListSearchQuery}
                onChange={(e) => setPriceListSearchQuery(e.target.value)}
                style={{ fontSize: '12px', padding: '8px 32px 8px 8px', height: '36px' }}
              />
              <span className="search-icon">🔍</span>
            </div>
          </div>

          {/* لیست کالاها و قیمت‌ها */}
          <div className="printable-price-list" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', padding: '2px' }}>
            <style>{`
              @media print {
                body * {
                  visibility: hidden;
                }
                .printable-price-list, .printable-price-list * {
                  visibility: visible;
                }
                .printable-price-list {
                  position: absolute;
                  left: 0;
                  top: 0;
                  width: 100%;
                  height: auto;
                  overflow: visible;
                }
                .printable-price-list .card {
                  border: 1px solid #333 !important;
                  background-color: #fff !important;
                  color: #000 !important;
                  box-shadow: none !important;
                  page-break-inside: avoid;
                }
                .printable-price-list strong, .printable-price-list span, .printable-price-list div {
                  color: #000 !important;
                }
              }
            `}</style>
            {priceListLoading ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '200px', color: 'var(--text-muted)', fontSize: '13px' }}>
                🔄 در حال دریافت لیست قیمت...
              </div>
            ) : priceListError ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px' }}>
                <div>⚠️ {priceListError}</div>
                <button onClick={() => handleFetchPriceList(selectedDaftarId)} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
              </div>
            ) : filteredPriceList.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>کالایی یافت نشد.</div>
            ) : (
              <div className="responsive-grid-2" style={{ alignContent: 'start', gap: '8px' }}>
                {filteredPriceList.map((item, idx) => (
                  <div
                    key={idx}
                    className="card"
                    style={{
                      margin: 0,
                      padding: '10px',
                      display: 'flex',
                      gap: '10px',
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-secondary)',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    {/* تصویر کالا */}
                    <div style={{ width: '80px', height: '80px', flexShrink: 0, borderRadius: '8px', backgroundColor: '#fff', overflow: 'hidden', border: '1px solid var(--border-color)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <img
                        src={urlProductImage && item.img ? `${urlProductImage}${item.img}` : '/assets/sinalogo.png'}
                        alt={item.name_product}
                        onError={(e) => { e.target.src = '/assets/sinalogo.png'; }}
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                      />
                    </div>

                    {/* اطلاعات کالا */}
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12px', textAlign: 'right' }}>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 'bold', fontSize: '12.5px', lineHeight: '1.4' }}>
                        {item.name_product}
                      </div>
                      
                      <div style={{ color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace' }}>
                        کد کالا: {item.code_product}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>قیمت پایه:</span>
                        <strong style={{ color: 'var(--text-primary)' }}>{item.fi_kala?.toLocaleString()} ریال</strong>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border-color)', paddingTop: '2px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: '600' }}>با مالیات:</span>
                        <strong style={{ color: 'var(--primary)', fontSize: '13px', fontWeight: 'bold' }}>{item.fiWithTax?.toLocaleString()} ریال</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ۱۳. نقشه و مسیر بازاریاب (visitor-route) */}
      {activeReport === 'visitor-route' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: '10px', height: '100%' }}>
          {/* کادر فیلترهای نقشه */}
          <div className="card" style={{ padding: '10px', margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', flexShrink: 0, position: 'relative', zIndex: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12.5px', fontWeight: 'bold', color: 'var(--text-secondary)' }}>🗺️ نقشه و مسیر بازاریابی</span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', alignItems: 'end' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <label className="input-label" style={{ fontSize: '10px', fontWeight: 'bold', marginBottom: 0 }}>انتخاب بازاریاب:</label>
                <select
                  className="input-field"
                  value={selectedRouteVisitorId}
                  onChange={(e) => setSelectedRouteVisitorId(e.target.value)}
                  style={{ width: '100%', fontSize: '12px', padding: '6px', height: '36px', margin: 0 }}
                >
                  {routeVisitorList.length === 0 ? (
                    <option value="">(بدون بازاریاب)</option>
                  ) : (
                    routeVisitorList.map(v => (
                      <option key={v.value} value={v.value}>{v.label}</option>
                    ))
                  )}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <JalaliDatePicker
                  label="تاریخ مسیر:"
                  value={routeDate}
                  onChange={(newVal) => setRouteDate(newVal)}
                />
              </div>
            </div>
          </div>

          {/* نقشه */}
          <div className="card" style={{ flex: 1, margin: 0, padding: '6px', position: 'relative', minHeight: '260px', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            {routeLoading ? (
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '13px' }}>
                🔄 در حال دریافت مسیر حرکت بازاریاب...
              </div>
            ) : routeError ? (
              <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-danger)', fontSize: '12px', margin: 'auto' }}>
                <div>⚠️ {routeError}</div>
                <button onClick={() => handleFetchVisitorRoute(selectedRouteVisitorId, routeDate)} className="btn btn-outline" style={{ marginTop: '8px', padding: '6px 12px', fontSize: '11px' }}>🔄 تلاش مجدد</button>
              </div>
            ) : visitorRoutePoints.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px', margin: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
                <span>📍 مسیری برای این تاریخ یافت نشد.</span>
                <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>آیا جی‌پی‌اس بازاریاب روشن بوده است؟</span>
              </div>
            ) : (
              <div style={{ flex: 1, width: '100%', height: '100%', position: 'relative' }}>
                <LeafletMap points={visitorRoutePoints} visits={visitorRouteVisits} />
              </div>
            )}
          </div>

          {/* آمار پایینی شیشه‌ای */}
          {visitorRoutePoints.length > 0 && (
            <div className="card" style={{
              padding: '12px',
              margin: 0,
              backgroundColor: 'var(--bg-secondary)',
              boxShadow: 'var(--shadow-sm)',
              flexShrink: 0
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px', borderBottom: '1.5px dashed var(--border-color)', paddingBottom: '8px', marginBottom: '8px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>🛒 تعداد سفارش:</span>
                  <strong style={{ fontSize: '14px', color: 'var(--primary)', fontFamily: 'monospace' }}>{visitorRouteStats.countOrder}</strong>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>❌ عدم سفارش:</span>
                  <strong style={{ fontSize: '14px', color: 'var(--text-danger)', fontFamily: 'monospace' }}>{visitorRouteStats.countNotOrder}</strong>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>📍 تعداد کل ویزیت:</span>
                  <strong style={{ fontSize: '14px', color: 'var(--text-primary)', fontFamily: 'monospace' }}>{visitorRouteStats.countVisit}</strong>
                </div>
              </div>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>💰 مبلغ سفارشات:</span>
                  <strong style={{ fontSize: '13px', color: 'var(--primary)' }}>{visitorRouteStats.sumTotalPrice?.toLocaleString()} ریال</strong>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                  <span style={{ fontSize: '10px', color: 'var(--text-secondary)' }}>📊 میانگین هر سفارش:</span>
                  <strong style={{ fontSize: '13px', color: 'var(--text-primary)' }}>{visitorRouteStats.avgPriceOrder?.toLocaleString()} ریال</strong>
                </div>
              </div>
            </div>
          )}
        </div>
      )}


    </div>
  );
};

export default Reports;
