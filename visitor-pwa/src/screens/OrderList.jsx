import React, { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db';
import { syncService } from '../sync';

// SVG Icons Object for sleek modern look
const Icons = {
  Search: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  ),
  User: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  Calendar: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  CheckCircle: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
  ),
  Clock: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline>
    </svg>
  ),
  Hash: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="4" y1="9" x2="20" y2="9"></line><line x1="4" y1="15" x2="20" y2="15"></line><line x1="10" y1="3" x2="8" y2="21"></line><line x1="16" y1="3" x2="14" y2="21"></line>
    </svg>
  ),
  CreditCard: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line>
    </svg>
  ),
  MessageSquare: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
    </svg>
  ),
  Trash: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  ),
  Edit: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"></path>
    </svg>
  ),
  ChevronDown: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="6 9 12 15 18 9"></polyline>
    </svg>
  ),
  ChevronUp: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="18 15 12 9 6 15"></polyline>
    </svg>
  ),
  Upload: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="16 16 12 12 8 16"></polyline><line x1="12" y1="12" x2="12" y2="21"></line><path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3"></path>
    </svg>
  ),
  Box: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  )
};

const OrderList = ({ user, onNavigate, onEditOrder }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [activeModalOrder, setActiveModalOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showStats, setShowStats] = useState(true);

  // بارگیری زنده تمام اقلام سفارشات
  const allOrders = useLiveQuery(() => db.orders.toArray(), []);

  // گروه‌بندی و محاسبات در دیتابیس محلی
  const ordersGrouped = useLiveQuery(async () => {
    if (!allOrders) return [];
    
    // فیلتر جستجو
    let list = [...allOrders];
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        o => o.TitleTafzil?.toLowerCase().includes(q) || 
             o.Shomare?.toString().includes(q) ||
             o.productName?.toLowerCase().includes(q)
      );
    }

    // فیلتر وضعیت ارسال
    if (statusFilter === 'sent') {
      list = list.filter(o => o.ShomareInServer && o.ShomareInServer > 0);
    } else if (statusFilter === 'unsent') {
      list = list.filter(o => !o.ShomareInServer || o.ShomareInServer === 0);
    }

    const groups = {};
    list.forEach((row) => {
      const sh = row.Shomare;
      if (!groups[sh]) {
        groups[sh] = {
          Shomare: sh,
          DateInsert: row.DateInsert,
          CodeTafzil: row.CodeTafzil,
          TitleTafzil: row.TitleTafzil,
          ShomareInServer: row.ShomareInServer,
          Sharh: row.Sharh,
          nameNahveT: row.nameNahveT,
          codeNahveT: row.codeNahveT,
          CodeTabaghe: row.CodeTabaghe,
          NameTabaghe: row.NameTabaghe,
          priceTotalSum: 0,
          items: []
        };
      }
      groups[sh].priceTotalSum += row.priceTotal || 0;
      groups[sh].items.push(row);
    });

    // تبدیل شیء به آرایه و مرتب‌سازی نزولی بر اساس شماره سفارش
    return Object.values(groups).sort((a, b) => b.Shomare - a.Shomare);
  }, [allOrders, searchQuery, statusFilter]);

  // محاسبات شمارش سفارشات برای نمایش روی دکمه‌های فیلتر و داشبورد
  const counts = useMemo(() => {
    if (!allOrders) return { all: 0, sent: 0, unsent: 0, totalAmount: 0 };
    const allSet = new Set();
    const sentSet = new Set();
    const unsentSet = new Set();
    
    allOrders.forEach(o => {
      allSet.add(o.Shomare);
      if (o.ShomareInServer && o.ShomareInServer > 0) {
        sentSet.add(o.Shomare);
      } else {
        unsentSet.add(o.Shomare);
      }
    });

    const uniqueOrdersAmount = {};
    allOrders.forEach(o => {
      if (!uniqueOrdersAmount[o.Shomare]) {
        uniqueOrdersAmount[o.Shomare] = 0;
      }
      uniqueOrdersAmount[o.Shomare] += o.priceTotal || 0;
    });
    const totalAmount = Object.values(uniqueOrdersAmount).reduce((a, b) => a + b, 0);

    return {
      all: allSet.size,
      sent: sentSet.size,
      unsent: unsentSet.size,
      totalAmount
    };
  }, [allOrders]);

  const handleEditOrder = (order) => {
    if (onEditOrder) {
      onEditOrder(order);
    }
  };

  const handleSyncOrder = async (shomare) => {
    setSyncing(true);
    try {
      await syncService.uploadOfflineOrders(user);
      alert('سفارش با موفقیت به سرور ارسال و شماره رهگیری دریافت شد.');
    } catch (error) {
      console.error('Failed to sync order:', error);
      alert('ارسال سفارش ناموفق بود. لطفاً اینترنت خود را چک کنید.');
    } finally {
      setSyncing(false);
    }
  };

  const handleDeleteOrder = async (shomare) => {
    if (!window.confirm('آیا از حذف این سفارش محلی اطمینان دارید؟')) return;
    
    try {
      await db.orders.where('Shomare').equals(shomare).delete();
    } catch (error) {
      console.error('Failed to delete order:', error);
    }
  };

  return (
    <div className="order-list-screen-container fade-in">
      <style>{`
        .order-list-screen-container {
          flex: 1;
          min-height: 0;
          display: flex;
          flex-direction: column;
          width: 100%;
          overflow: hidden;
          font-family: inherit;
          direction: rtl;
        }

        /* هدر داشبورد آماری */
        .order-stats-dashboard {
          background: linear-gradient(135deg, var(--primary), var(--primary-hover));
          border-radius: var(--radius-lg);
          padding: 16px;
          margin-bottom: 16px;
          color: #fff;
          box-shadow: 0 8px 24px var(--primary-glow);
          display: flex;
          flex-direction: column;
          gap: 12px;
          position: relative;
          overflow: hidden;
        }

        .order-stats-dashboard::after {
          content: '';
          position: absolute;
          width: 150px;
          height: 150px;
          background: rgba(255, 255, 255, 0.08);
          border-radius: 50%;
          top: -50px;
          left: -50px;
          pointer-events: none;
        }

        .order-stats-main {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .order-stats-title {
          font-size: 11.5px;
          opacity: 0.85;
          font-weight: 500;
        }

        .order-stats-value {
          font-size: 19px;
          font-weight: 900;
          letter-spacing: 0.5px;
          margin-top: 4px;
        }

        .order-stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          border-top: 1px solid rgba(255, 255, 255, 0.15);
          padding-top: 12px;
        }

        .order-stats-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .order-stats-item-lbl {
          font-size: 10px;
          opacity: 0.75;
          margin-bottom: 2px;
        }

        .order-stats-item-val {
          font-size: 13px;
          font-weight: 700;
        }
        
        .order-search-box-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          padding: 10px;
          margin-bottom: 12px;
          box-shadow: var(--shadow-sm);
        }
        
        .order-search-input-wrapper {
          position: relative;
          width: 100%;
          display: flex;
          align-items: center;
        }
        
        .order-search-input {
          width: 100%;
          padding: 10px 40px 10px 16px;
          font-size: 13px;
          border-radius: var(--radius-md);
          border: 1.5px solid var(--border-color);
          background-color: var(--bg-primary);
          color: var(--text-primary);
          outline: none;
          transition: all var(--transition-fast);
          direction: rtl;
          text-align: right;
        }
        
        .order-search-input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-glow);
        }
        
        .order-search-icon-right {
          position: absolute;
          right: 14px;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
        }
        
        .order-filter-segments {
          display: flex;
          background: var(--bg-secondary);
          padding: 4px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          margin-bottom: 14px;
          gap: 4px;
        }
        
        .order-filter-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 8px 6px;
          font-size: 12px;
          font-weight: 700;
          border-radius: var(--radius-sm);
          border: none;
          background: transparent;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .order-filter-btn.active {
          background: var(--bg-primary);
          box-shadow: var(--shadow-sm);
        }

        .order-filter-btn-all.active {
          color: var(--primary);
        }
        .order-filter-btn-unsent.active {
          color: #f59e0b;
        }
        .order-filter-btn-sent.active {
          color: var(--secondary);
        }
        
        .order-filter-badge {
          font-size: 9.5px;
          padding: 1px 6px;
          border-radius: var(--radius-full);
          font-weight: 700;
          background: var(--bg-tertiary);
          color: var(--text-secondary);
        }
        .order-filter-btn-all.active .order-filter-badge { background: var(--primary); color: #fff; }
        .order-filter-btn-unsent.active .order-filter-badge { background: #f59e0b; color: #fff; }
        .order-filter-btn-sent.active .order-filter-badge { background: var(--secondary); color: #fff; }
        
        .order-list-scrollable {
          flex: 1;
          min-height: 0;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          gap: 12px;
          padding: 2px 4px 120px 4px;
        }
        
        /* کارت‌های شیشه‌ای شیک و فشرده */
        .order-card-new {
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 10px 12px;
          box-shadow: var(--shadow-sm);
          position: relative;
          overflow: hidden;
          transition: all var(--transition-normal);
          flex-shrink: 0;
          margin-bottom: 8px;
        }
        
        .order-card-new:hover {
          transform: translateY(-1px);
          box-shadow: var(--shadow-md);
          border-color: rgba(var(--primary-rgb), 0.3);
        }
        
        .order-card-status-bar {
          position: absolute;
          top: 0;
          right: 0;
          left: 0;
          height: 3.5px;
        }
        .order-card-status-bar-sent {
          background: linear-gradient(to left, #10b981, #34d399);
        }
        .order-card-status-bar-unsent {
          background: linear-gradient(to left, #f59e0b, #fbbf24);
        }
        
        .order-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 6px;
          margin-top: 2px;
        }
        
        .order-client-name {
          font-size: 13.5px;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 3px;
          display: flex;
          align-items: center;
          gap: 5px;
        }

        .order-client-name svg {
          color: var(--primary);
        }
        
        .order-client-meta {
          font-size: 10px;
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .order-client-meta-icon {
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }
        
        .order-status-badge {
          font-size: 9.5px;
          font-weight: 700;
          padding: 3px 6px;
          border-radius: var(--radius-full);
          display: flex;
          align-items: center;
          gap: 3px;
        }
        .order-status-badge-sent {
          background-color: rgba(16, 185, 129, 0.1);
          color: #10b981;
          border: 1px solid rgba(16, 185, 129, 0.15);
        }
        .order-status-badge-unsent {
          background-color: rgba(245, 158, 11, 0.1);
          color: #f59e0b;
          border: 1px solid rgba(245, 158, 11, 0.15);
        }
        
        /* استایل مشخصات میانی فشرده */
        .order-compact-details {
          background: var(--bg-primary);
          border: 1px solid var(--border-color);
          border-radius: 8px;
          padding: 6px 8px;
          margin-bottom: 8px;
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .order-compact-row {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 11px;
          color: var(--text-secondary);
          flex-wrap: wrap;
        }

        .order-compact-item {
          display: inline-flex;
          align-items: center;
          gap: 3px;
        }

        .order-compact-item svg {
          color: var(--text-muted);
        }

        .order-compact-item.price-tag {
          font-weight: 800;
          color: var(--primary);
        }

        .order-compact-item.price-tag svg {
          color: var(--primary);
        }

        .compact-separator {
          color: var(--border-color);
          font-weight: 300;
        }

        .order-compact-sharh {
          font-size: 10px;
          color: var(--text-muted);
          display: flex;
          align-items: center;
          gap: 4px;
          border-top: 1px dashed var(--border-color);
          padding-top: 4px;
          margin-top: 2px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        
        .receipt-item-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 0;
          border-bottom: 1px solid var(--border-color);
          font-size: 11.5px;
        }
        
        .receipt-item-row:last-child {
          border-bottom: none;
        }
        
        .receipt-product-name {
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: 2px;
        }
        
        .receipt-product-qty {
          color: var(--text-secondary);
          font-size: 10px;
        }
        
        .receipt-product-price {
          font-weight: 800;
          color: var(--text-primary);
        }
        
        .order-card-actions {
          display: flex;
          gap: 6px;
          margin-top: 2px;
        }
        
        .order-action-btn {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 6px 10px;
          font-size: 10.5px;
          font-weight: 700;
          border-radius: var(--radius-sm);
          border: none;
          cursor: pointer;
          transition: all var(--transition-fast);
        }
        
        .order-btn-outline {
          background: var(--bg-primary);
          border: 1.5px solid var(--border-color);
          color: var(--text-secondary);
        }
        .order-btn-outline:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
          border-color: var(--text-muted);
        }
        
        .order-btn-primary {
          background: linear-gradient(135deg, var(--primary), var(--primary-hover));
          color: #fff;
          box-shadow: 0 4px 12px var(--primary-glow);
        }
        .order-btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px var(--primary-glow);
        }
        
        .order-btn-danger-outline {
          background: transparent;
          border: 1.5px solid rgba(239, 68, 68, 0.2);
          color: var(--danger);
          flex: 0.3;
        }
        .order-btn-danger-outline:hover {
          background: rgba(239, 68, 68, 0.06);
          border-color: var(--danger);
        }

        .order-finalized-text {
          flex: 2;
          font-size: 11px;
          color: var(--text-secondary);
          text-align: left;
          align-self: center;
          padding-left: 4px;
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 4px;
        }

        /* Modernized Modals */
        .modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background-color: rgba(0, 0, 0, 0.45);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 20px;
        }

        .modal-sheet {
          background: var(--bg-secondary);
          border-radius: 20px;
          width: 100%;
          max-width: 500px;
          padding: 20px;
          max-height: 80vh;
          box-shadow: var(--shadow-lg);
          border: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 14px;
          animation: slideUpModal 0.25s cubic-bezier(0.4, 0, 0.2, 1);
        }

        @keyframes slideUpModal {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .modal-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 10px;
        }

        .modal-title {
          font-size: 14px;
          font-weight: 850;
          color: var(--text-primary);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .modal-close-btn {
          background: none;
          border: none;
          font-size: 18px;
          cursor: pointer;
          color: var(--text-muted);
          padding: 4px;
          display: flex;
          align-items: center;
        }
      `}</style>

      {/* هدر آماری مدرن جمع‌شونده */}
      {showStats ? (
        <div className="order-stats-dashboard">
          <button 
            type="button"
            onClick={() => setShowStats(false)}
            style={{
              position: 'absolute',
              top: '12px',
              left: '12px',
              background: 'rgba(255, 255, 255, 0.15)',
              border: 'none',
              borderRadius: '50%',
              width: '28px',
              height: '28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              cursor: 'pointer',
              zIndex: 5
            }}
            title="بستن آمار"
          >
            <Icons.ChevronUp width="16" height="16" />
          </button>
          <div className="order-stats-main">
            <div>
              <div className="order-stats-title">جمع کل مبالغ سفارشات</div>
              <div className="order-stats-value">
                {counts.totalAmount.toLocaleString()} <span style={{ fontSize: '11px', fontWeight: 'normal' }}>ریال</span>
              </div>
            </div>
            <div style={{ opacity: 0.9, marginLeft: '24px' }}>
              <Icons.Box width="32" height="32" />
            </div>
          </div>
          <div className="order-stats-grid">
            <div className="order-stats-item">
              <span className="order-stats-item-lbl">کل سفارش‌ها</span>
              <span className="order-stats-item-val">{counts.all}</span>
            </div>
            <div className="order-stats-item" style={{ borderRight: '1px solid rgba(255,255,255,0.15)', borderLeft: '1px solid rgba(255,255,255,0.15)' }}>
              <span className="order-stats-item-lbl">ارسال شده</span>
              <span className="order-stats-item-val" style={{ color: '#a7f3d0' }}>{counts.sent}</span>
            </div>
            <div className="order-stats-item">
              <span className="order-stats-item-lbl">انتظار ارسال</span>
              <span className="order-stats-item-val" style={{ color: '#fde68a' }}>{counts.unsent}</span>
            </div>
          </div>
        </div>
      ) : (
        <div 
          onClick={() => setShowStats(true)}
          className="order-stats-dashboard-collapsed"
          style={{
            background: 'linear-gradient(135deg, var(--primary), var(--primary-hover))',
            borderRadius: 'var(--radius-md)',
            padding: '10px 14px',
            marginBottom: '12px',
            color: '#fff',
            boxShadow: '0 4px 12px var(--primary-glow)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: '600',
            position: 'relative'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span>📊 آمار:</span>
            <span>{counts.all} سفارش</span>
            <span style={{ opacity: 0.5 }}>|</span>
            <span style={{ color: '#fde68a' }}>{counts.unsent} انتظار</span>
            <span style={{ opacity: 0.5 }}>|</span>
            <span>جمع: {counts.totalAmount.toLocaleString()} ریال</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <Icons.ChevronDown width="16" height="16" />
          </div>
        </div>
      )}

      {/* باکس جستجو */}
      <div className="order-search-box-card">
        <div className="order-search-input-wrapper">
          <input
            type="text"
            className="order-search-input"
            placeholder="جستجو بر اساس نام مشتری، کالا یا شماره سفارش..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <span className="order-search-icon-right">
            <Icons.Search />
          </span>
        </div>
      </div>

      {/* دکمه‌های فیلتر وضعیت */}
      <div className="order-filter-segments">
        <button
          type="button"
          onClick={() => setStatusFilter('all')}
          className={`order-filter-btn order-filter-btn-all ${statusFilter === 'all' ? 'active' : ''}`}
        >
          <span>همه</span>
          <span className="order-filter-badge">{counts.all}</span>
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('unsent')}
          className={`order-filter-btn order-filter-btn-unsent ${statusFilter === 'unsent' ? 'active' : ''}`}
        >
          <span>ارسال نشده</span>
          <span className="order-filter-badge">{counts.unsent}</span>
        </button>
        <button
          type="button"
          onClick={() => setStatusFilter('sent')}
          className={`order-filter-btn order-filter-btn-sent ${statusFilter === 'sent' ? 'active' : ''}`}
        >
          <span>ارسال شده</span>
          <span className="order-filter-badge">{counts.sent}</span>
        </button>
      </div>

      {/* لیست اسکرول‌شونده سفارش‌ها */}
      <div className="order-list-scrollable">
        {ordersGrouped?.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '13px' }}>
            هیچ سفارشی یافت نشد.
          </div>
        ) : (
          ordersGrouped?.map((order) => {
            const isSent = order.ShomareInServer && order.ShomareInServer > 0;

            return (
              <div key={order.Shomare} className="order-card-new">
                {/* نوار وضعیت در بالای کارت */}
                <div className={`order-card-status-bar ${isSent ? 'order-card-status-bar-sent' : 'order-card-status-bar-unsent'}`}></div>

                {/* هدر کارت */}
                <div className="order-card-header">
                  <div>
                    <h4 className="order-client-name">
                      <Icons.User width="14" height="14" />
                      {order.TitleTafzil}
                    </h4>
                    <div className="order-client-meta">
                      <span className="order-client-meta-icon">کد: {order.CodeTafzil}</span>
                      <span>•</span>
                      <span className="order-client-meta-icon">
                        <Icons.Calendar />
                        {order.DateInsert?.split(' ')[0]}
                      </span>
                    </div>
                  </div>

                  {isSent ? (
                    <span className="order-status-badge order-status-badge-sent">
                      <Icons.CheckCircle width="11" height="11" />
                      سرور: {order.ShomareInServer}
                    </span>
                  ) : (
                    <span className="order-status-badge order-status-badge-unsent">
                      <Icons.Clock width="11" height="11" />
                      ارسال نشده
                    </span>
                  )}
                </div>

                {/* مشخصات میانی فشرده */}
                <div className="order-compact-details">
                  <div className="order-compact-row">
                    <span className="order-compact-item"><Icons.Hash width="11" height="11" /> {order.Shomare}</span>
                    <span className="compact-separator">|</span>
                    <span className="order-compact-item"><Icons.CreditCard width="11" height="11" /> {order.nameNahveT || 'نامشخص'}</span>
                    <span className="compact-separator">|</span>
                    <span className="order-compact-item price-tag"><Icons.Box width="11" height="11" /> {order.priceTotalSum.toLocaleString()} ریال</span>
                  </div>
                  {order.Sharh && order.Sharh !== '0' && order.Sharh !== 0 && (
                    <div className="order-compact-sharh">
                      <Icons.MessageSquare width="11" height="11" />
                      <span>شرح: {order.Sharh}</span>
                    </div>
                  )}
                </div>

                {/* دکمه‌های کنترل کارت */}
                <div className="order-card-actions" style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%' }}>
                  <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                    <button 
                      onClick={() => setActiveModalOrder(order)}
                      className="order-action-btn order-btn-outline"
                      style={{ flex: 1 }}
                    >
                      <Icons.Box />
                      <span>مشاهده اقلام</span>
                    </button>

                    {!isSent && (
                      <button 
                        onClick={() => handleSyncOrder(order.Shomare)}
                        disabled={syncing}
                        className="order-action-btn order-btn-primary"
                        style={{ flex: 1 }}
                      >
                        <Icons.Upload />
                        <span>ارسال به سرور</span>
                      </button>
                    )}
                  </div>

                  {!isSent && (
                    <div style={{ display: 'flex', gap: '6px', width: '100%' }}>
                      <button 
                        onClick={() => handleEditOrder(order)}
                        disabled={syncing}
                        className="order-action-btn order-btn-outline"
                        title="ویرایش"
                        style={{ flex: 1 }}
                      >
                        <Icons.Edit />
                        <span>ویرایش</span>
                      </button>
                      <button 
                        onClick={() => handleDeleteOrder(order.Shomare)}
                        disabled={syncing}
                        className="order-action-btn order-btn-danger-outline"
                        title="حذف سفارش"
                        style={{ flex: 1 }}
                      >
                        <Icons.Trash />
                        <span>حذف</span>
                      </button>
                    </div>
                  )}

                  {isSent && (
                    <div className="order-finalized-text" style={{ display: 'flex', justifyContent: 'center', width: '100%', marginTop: '2px' }}>
                      <span>✓ نهایی شده و غیر قابل تغییر</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* پاپ‌آپ مشاهده اقلام سفارش */}
      {activeModalOrder && (
        <div className="modal-overlay" onClick={() => setActiveModalOrder(null)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Icons.Box />
                <span>اقلام سفارش شماره {activeModalOrder.Shomare}</span>
              </h3>
              <button className="modal-close-btn" onClick={() => setActiveModalOrder(null)}>✕</button>
            </div>
            
            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
              <strong>مشتری:</strong> {activeModalOrder.TitleTafzil}
            </div>

            <div style={{ overflowY: 'auto', flex: 1, paddingLeft: '4px', minHeight: '0', border: '1px solid var(--border-color)', borderRadius: '10px', padding: '10px', backgroundColor: 'var(--bg-primary)' }}>
              {activeModalOrder.items.map((item, idx) => (
                <div key={idx} className="receipt-item-row">
                  <div>
                    <div className="receipt-product-name">{item.productName}</div>
                    <div className="receipt-product-qty">
                      {item.Quantity || 0} کارتن و {item.Meghdar || 0} عدد
                    </div>
                  </div>
                  <span className="receipt-product-price">
                    {(item.priceTotal || 0).toLocaleString()} <span style={{ fontSize: '9px', fontWeight: 'normal' }}>ریال</span>
                  </span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', background: 'rgba(59, 130, 246, 0.08)', borderRadius: '12px', border: '1px dashed var(--primary)' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: 'var(--text-secondary)' }}>جمع کل مبالغ</span>
              <span style={{ fontSize: '15px', fontWeight: '850', color: 'var(--primary)' }}>
                {activeModalOrder.priceTotalSum.toLocaleString()} <span style={{ fontSize: '10px', fontWeight: 'normal' }}>ریال</span>
              </span>
            </div>

            <button 
              className="order-action-btn order-btn-primary" 
              onClick={() => setActiveModalOrder(null)}
              style={{ width: '100%', marginTop: '8px' }}
            >
              بستن
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderList;
