import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, getSetting } from '../db';
import { syncService } from '../sync';
import { api } from '../api';
import moment from 'moment-jalaali';

const Icons = {
  User: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle>
    </svg>
  ),
  UserPlus: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line>
    </svg>
  ),
  MapPin: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle>
    </svg>
  ),
  Search: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
    </svg>
  ),
  FileText: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline>
    </svg>
  ),
  CreditCard: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="2" y="5" width="20" height="14" rx="2" ry="2"></rect><line x1="2" y1="10" x2="22" y2="10"></line>
    </svg>
  ),
  Info: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line>
    </svg>
  ),
  Phone: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
    </svg>
  ),
  Calendar: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>
    </svg>
  ),
  Trash: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
    </svg>
  ),
  Box: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line>
    </svg>
  ),
  ChevronLeft: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <polyline points="15 18 9 12 15 6"></polyline>
    </svg>
  ),
  Plus: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  ),
  Minus: (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <line x1="5" y1="12" x2="19" y2="12"></line>
    </svg>
  )
};

const normalizeText = (str) => {
  if (str === null || str === undefined) return '';
  const s = typeof str === 'string' ? str : String(str);
  return s
    .replace(/[۰-۹]/g, (d) => '0123456789'[d.charCodeAt(0) - 1776])
    .replace(/[٠-٩]/g, (d) => '0123456789'[d.charCodeAt(0) - 1632])
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .toLowerCase()
    .trim();
};

const toPersianDigits = (str) => {
  if (str === null || str === undefined) return '';
  return String(str).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
};

const OrderPlacement = ({ preSelectedCustomer, editingOrder, user, onNavigate }) => {
  const [selectedCustomer, setSelectedCustomer] = useState(preSelectedCustomer || null);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [allCategoryProducts, setAllCategoryProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categorySearch, setCategorySearch] = useState('');
  
  // سبد خرید: کلید کالا به تعداد و مقدار
  const [cart, setCart] = useState({}); // { [productId]: { quantity, meghdar, product } }
  
  const [activeStep, setActiveStep] = useState('header'); // 'header', 'catalog', or 'checkout'
  const [paymentMethod, setPaymentMethod] = useState('');
  const [orderingName, setOrderingName] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [assignedOrderNumber, setAssignedOrderNumber] = useState(0);
  const [imageHost, setImageHost] = useState('');
  const [viewMode, setViewMode] = useState(() => localStorage.getItem('orderViewMode') || 'list');
  const [customerSearch, setCustomerSearch] = useState('');
  const [visibleProductsCount, setVisibleProductsCount] = useState(40);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [dbSyncTrigger, setDbSyncTrigger] = useState(0);
  const [isOrderLoading, setIsOrderLoading] = useState(false);

  // پاپ‌آپ‌های مشتری، گزارشات و عدم سفارش
  const [showRouteCustomersModal, setShowRouteCustomersModal] = useState(false);
  const [showAllCustomersModal, setShowAllCustomersModal] = useState(false);
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [showStatementModal, setShowStatementModal] = useState(false);
  const [showNotOrderingModal, setShowNotOrderingModal] = useState(false);

  // جستجوی مشتری در پاپ‌آپ‌ها
  const [routeCustomerSearch, setRouteCustomerSearch] = useState('');
  const [allCustomerSearch, setAllCustomerSearch] = useState('');
  const [visibleCustomersCount, setVisibleCustomersCount] = useState(50);

  // صورت‌حساب مشتری
  const [statementData, setStatementData] = useState([]);
  const [statementLoading, setStatementLoading] = useState(false);
  const [statementError, setStatementError] = useState(null);

  // علت عدم سفارش
  const [notOrderingReasons, setNotOrderingReasons] = useState([
    { value: 1, label: 'موجودی کافی بود' },
    { value: 2, label: 'عدم حضور صاحب فروشگاه' },
    { value: 3, label: 'قیمت بالا / عدم تمایل به قیمت' },
    { value: 4, label: 'بسته بودن فروشگاه' },
    { value: 5, label: 'سایر علل' }
  ]);
  const [selectedNotOrderingReason, setSelectedNotOrderingReason] = useState('');
  const [notOrderingNotes, setNotOrderingNotes] = useState('');
  const [notOrderingSubmitLoading, setNotOrderingSubmitLoading] = useState(false);

  // فیلدهای مشتری جدید
  const [newCustTitle, setNewCustTitle] = useState('');
  const [newCustStoreName, setNewCustStoreName] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [newCustTel, setNewCustTel] = useState('');
  const [newCustMobile, setNewCustMobile] = useState('');
  const [newCustCodeMelli, setNewCustCodeMelli] = useState('');
  const [newCustGroupCode, setNewCustGroupCode] = useState('');
  const [newCustNotes, setNewCustNotes] = useState('');
  const [newCustLat, setNewCustLat] = useState('');
  const [newCustLon, setNewCustLon] = useState('');
  const [newCustGpsLoading, setNewCustGpsLoading] = useState(false);

  useEffect(() => {
    const loadImageHost = async () => {
      const serverUrl = await getSetting('urlServer', '');
      if (!serverUrl) return;
      try {
        const urlObj = new URL(serverUrl);
        setImageHost(urlObj.origin);
      } catch (e) {
        console.warn('Failed to parse server URL for image host:', e);
      }
    };
    loadImageHost();
  }, []);

  // دبانس کردن سرچ کالا برای جلوگیری از لگ تایپ
  useEffect(() => {
    const handler = setTimeout(() => {
      setSearchQuery(searchInput);
    }, 250);
    return () => clearTimeout(handler);
  }, [searchInput]);

  // ریست کردن تعداد نمایش کالاها با تغییر جستجو، دسته‌بندی یا نمای نمایش
  useEffect(() => {
    setVisibleProductsCount(40);
  }, [searchQuery, selectedCategory, viewMode]);

  // بارگیری دلایل عدم سفارش به صورت آنلاین
  useEffect(() => {
    const fetchReasons = async () => {
      if (!user) return;
      try {
        const data = await api.getReasonsNotOrdering(user.dbName);
        if (data && Array.isArray(data)) {
          const list = data.map(item => ({
            value: item.id,
            label: item.title
          }));
          setNotOrderingReasons(list);
        }
      } catch (err) {
        console.warn('Could not fetch reasons from server, using local offline defaults.');
      }
    };
    fetchReasons();
  }, [user]);

  // فراخوانی آنلاین صورت‌حساب مشتری
  useEffect(() => {
    const fetchStatement = async () => {
      if (!selectedCustomer || !showStatementModal || !user) return;
      const rawCode = selectedCustomer.codeTafzil || selectedCustomer.CodeTafzil;
      const tafzilCode = rawCode ? String(rawCode).trim() : '';
      console.log('fetchStatement calling getInvoice with:', user.dbName, 'tafzilCode:', tafzilCode);
      if (!tafzilCode) {
        setStatementError('کد تفصیلی مشتری مشخص نیست.');
        return;
      }
      setStatementLoading(true);
      setStatementError(null);
      setStatementData([]);
      try {
        const data = await api.getInvoice(user.dbName, tafzilCode);
        console.log('fetchStatement response data:', data);
        setStatementData(data || []);
      } catch (err) {
        console.error('fetchStatement error:', err);
        setStatementError('خطا در دریافت صورت‌حساب مشتری از سرور.');
      } finally {
        setStatementLoading(false);
      }
    };
    fetchStatement();
  }, [selectedCustomer, showStatementModal, user]);

  // ۱. واکشی آنلاین کالاها در زمان تغییر مشتری و ذخیره در دیتابیس محلی
  useEffect(() => {
    const syncProductsOnline = async () => {
      if (!selectedCustomer) return;
      if (isOrderLoading) return;
      setLoading(true);
      try {
        if (navigator.onLine && user) {
          const group = selectedCustomer.codeTabaghe || 0;
          console.log(`Syncing products online for customer class (codeGroup): ${group}`);
          const onlineProducts = await api.getProducts(user.dbName, group);
          if (onlineProducts && Array.isArray(onlineProducts)) {
            await db.products.clear();
            const mapped = onlineProducts.map(p => ({
              ...p,
              Id: p.Id !== undefined ? p.Id : p.id
            }));
            await db.products.bulkPut(mapped);
          }
        }
      } catch (err) {
        console.warn('Failed to sync online products:', err);
      } finally {
        setDbSyncTrigger(prev => prev + 1);
        setLoading(false);
      }
    };
    syncProductsOnline();
  }, [selectedCustomer, user, isOrderLoading]);

  // ۲. لود محلی کالاها با تغییر دسته‌بندی یا تکمیل همگام‌سازی
  useEffect(() => {
    const loadLocalProducts = async () => {
      if (!selectedCustomer) return;
      try {
        let list = await db.products.toArray();
        console.log('Dexie local products count:', list.length);
        if (list.length > 0) {
          console.log('Sample local product schema:', list[0]);
        }
        if (selectedCategory !== null && selectedCategory !== undefined && selectedCategory !== '') {
          list = list.filter(p => {
            const prodCat = p.code_category !== undefined ? p.code_category : 
                            (p.Code_category !== undefined ? p.Code_category : 
                            (p.codeCategory !== undefined ? p.codeCategory : p.CodeCategory));
            return prodCat !== undefined && prodCat !== null && String(prodCat).trim() === String(selectedCategory).trim();
          });
          console.log(`Filtered local products for category '${selectedCategory}':`, list.length);
        }
        setAllCategoryProducts(list);
      } catch (dbErr) {
        console.error('Failed to load local products:', dbErr);
      }
    };
    loadLocalProducts();
  }, [selectedCustomer, selectedCategory, dbSyncTrigger]);

  // ۳. لود سفارش ویرایشی (در صورت وجود)
  useEffect(() => {
    if (editingOrder) {
      const loadOrderData = async () => {
        setIsOrderLoading(true);
        setLoading(true);
        try {
          // الف) واکشی اطلاعات مشتری از دیتابیس محلی
          const cust = await db.customers.get(editingOrder.CodeTafzil.toString());
          if (cust) {
            setSelectedCustomer(cust);
          } else {
            setSelectedCustomer({
              codeTafzil: editingOrder.CodeTafzil,
              title: editingOrder.TitleTafzil,
              codeTabaghe: editingOrder.CodeTabaghe || 0,
              nameTabaghe: editingOrder.NameTabaghe || ''
            });
          }

          // ب) بارگذاری فیلدهای هدر
          setPaymentMethod(editingOrder.codeNahveT ? editingOrder.codeNahveT.toString() : '');
          setNotes(editingOrder.Sharh || '');
          setOrderingName(editingOrder.items[0]?.OrderingName || editingOrder.TitleTafzil || '');

          // ج) بازسازی سبد خرید
          const initialCart = {};
          for (const item of editingOrder.items) {
            const dbProd = await db.products.where('productCode').equals(item.productCode).first();
            if (dbProd) {
              initialCart[dbProd.Id] = {
                quantity: item.Quantity,
                meghdar: item.Meghdar,
                product: dbProd
              };
            } else {
              const mockProd = {
                Id: 'MOCK_' + item.productCode,
                productCode: item.productCode,
                productName: item.productName,
                ratio: item.ratio || 1,
                taxOnValueAdded: item.taxOnValueAdded || 0,
                basePrice: item.basePrice || 0,
                minPrice: item.minPrice || 0,
                maxPrice: item.maxPrice || 0,
                unitName: item.unitName || '',
                unitValue: item.unitValue || '',
                remaining: 0
              };
              initialCart[mockProd.Id] = {
                quantity: item.Quantity,
                meghdar: item.Meghdar,
                product: mockProd
              };
            }
          }
          setCart(initialCart);
        } catch (err) {
          console.error('Error loading order for edit:', err);
        } finally {
          setLoading(false);
          setIsOrderLoading(false);
        }
      };
      loadOrderData();
    }
  }, [editingOrder]);

  const resetForm = () => {
    setSelectedCustomer(null);
    setSearchInput('');
    setSearchQuery('');
    setCart({});
    setActiveStep('header');
    setPaymentMethod('');
    setOrderingName('');
    setNotes('');
    setSuccess(false);
    setAssignedOrderNumber(0);
    setSelectedCategory(null);
    setCategorySearch('');
  };

  // توابع فرم مشتری جدید
  const handleGetNewCustomerLocation = () => {
    if (!navigator.geolocation) {
      alert('مرورگر شما از قابلیت موقعیت‌یابی پشتیبانی نمی‌کند.');
      return;
    }
    setNewCustGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setNewCustLat(position.coords.latitude.toString());
        setNewCustLon(position.coords.longitude.toString());
        setNewCustGpsLoading(false);
      },
      (error) => {
        console.error('Error getting location:', error);
        alert('دریافت موقعیت مکانی انجام نشد. دسترسی موقعیت گوشی را فعال کنید.');
        setNewCustGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveNewCustomer = async (e) => {
    e.preventDefault();
    if (!newCustTitle || !newCustGroupCode) {
      alert('وارد کردن نام حساب مشتری و گروه مشتری الزامی است.');
      return;
    }
    try {
      const formattedDate = moment().format('jYYYYjMMjDD');
      const currentTime = moment().format('HHmmss');
      const uniqueCode = `${currentTime}${formattedDate}${user ? user.code.toString() : ''}`;

      const selectedGroup = customerGroups.find(g => g.code.toString() === newCustGroupCode.toString());
      const newCustomerData = {
        codeTafzil: uniqueCode,
        title: newCustTitle,
        address: newCustAddress,
        tel: newCustTel,
        mobile: newCustMobile,
        codeMelli: newCustCodeMelli,
        OnvanFrooshgah: newCustStoreName,
        tozihat: newCustNotes,
        Lat: newCustLat,
        Lon: newCustLon,
        codeTabaghe: newCustGroupCode.toString(),
        nameTabaghe: selectedGroup ? selectedGroup.name : '',
        isNewOnDevice: true
      };
      await db.customers.put(newCustomerData);
      await db.routes.put({
        codeTafzil: uniqueCode,
        title: newCustTitle,
        address: newCustAddress,
        tel: newCustTel,
        mobile: newCustMobile,
        codeMelli: newCustCodeMelli,
        OnvanFrooshgah: newCustStoreName,
        tozihat: newCustNotes,
        Lat: newCustLat,
        Lon: newCustLon,
        codeTabaghe: newCustGroupCode.toString(),
        nameTabaghe: selectedGroup ? selectedGroup.name : '',
        isNewOnDevice: true
      });
      setNewCustTitle('');
      setNewCustStoreName('');
      setNewCustAddress('');
      setNewCustTel('');
      setNewCustMobile('');
      setNewCustCodeMelli('');
      setNewCustGroupCode('');
      setNewCustNotes('');
      setNewCustLat('');
      setNewCustLon('');
      setSelectedCustomer(newCustomerData);
      setShowNewCustomerModal(false);
      alert(`مشتری ${newCustTitle} ثبت شد و به عنوان مشتری فعلی سفارش انتخاب گردید.`);
    } catch (err) {
      console.error('Error saving customer:', err);
      alert('خطا در ذخیره‌سازی مشتری جدید.');
    }
  };

  // ثبت عدم سفارش مشتری
  const handleSubmitNotOrdering = async (e) => {
    e.preventDefault();
    if (!selectedCustomer) {
      alert('لطفاً ابتدا مشتری را انتخاب کنید.');
      return;
    }
    if (!selectedNotOrderingReason) {
      alert('لطفاً علت عدم سفارش را انتخاب کنید.');
      return;
    }
    setNotOrderingSubmitLoading(true);
    const submitNotOrderingData = async (latitude, longitude) => {
      const reasonLabel = notOrderingReasons.find(r => r.value.toString() === selectedNotOrderingReason.toString())?.label || 'علت نامشخص';
      const timestamp = moment().format('jYYYY/jMM/jDD HH:mm:ss');
      try {
        const res = await api.postNotOrdering(user.dbName, {
          customerCode: selectedCustomer.codeTafzil,
          customerName: selectedCustomer.title,
          reason: reasonLabel,
          lat: latitude,
          lon: longitude,
          karbar: user.code
        });
        if (res === -1000) {
          alert(`برای مشتری ${selectedCustomer.title} پیش از این در تاریخ امروز عدم سفارش ثبت شده است.`);
          setNotOrderingSubmitLoading(false);
          return;
        }
        await db.notOrdering.add({
          CodeTafzil: selectedCustomer.codeTafzil,
          TitleTafzil: selectedCustomer.title,
          DateInsert: timestamp,
          Lat: latitude,
          Lon: longitude,
          ReasonName: reasonLabel,
          isSent: true
        });
        alert('ثبت عدم سفارش با موفقیت انجام شد.');
        setShowNotOrderingModal(false);
        onNavigate('dashboard');
      } catch (err) {
        console.warn('Network error, saving not-ordering record offline:', err);
        await db.notOrdering.add({
          CodeTafzil: selectedCustomer.codeTafzil,
          TitleTafzil: selectedCustomer.title,
          DateInsert: timestamp,
          Lat: latitude,
          Lon: longitude,
          ReasonName: reasonLabel,
          isSent: false
        });
        alert('ارتباط با سرور برقرار نشد؛ اطلاعات عدم سفارش به صورت آفلاین ذخیره شد.');
        setShowNotOrderingModal(false);
        onNavigate('dashboard');
      } finally {
        setNotOrderingSubmitLoading(false);
      }
    };

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          await submitNotOrderingData(position.coords.latitude.toString(), position.coords.longitude.toString());
        },
        async () => {
          console.warn('GPS failed, submitting without coordinates');
          await submitNotOrderingData('', '');
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      await submitNotOrderingData('', '');
    }
  };

  // بارگیری اطلاعات محلی
  const categories = useLiveQuery(() => db.categories.toArray(), [], []);
  const paymentMethods = useLiveQuery(() => db.paymentMethods.toArray(), [], []);
  const allCustomers = useLiveQuery(() => db.customers.toArray(), [], []);
  const customerGroups = useLiveQuery(() => db.customerGroups.toArray(), [], []);
  const routeCustomers = useLiveQuery(() => db.routes.toArray(), [], []);
  const allDbProducts = useLiveQuery(() => db.products.toArray(), [], []);

  const filteredCategories = React.useMemo(() => {
    if (!categories) return [];
    if (!categorySearch.trim()) return categories;
    const query = normalizeText(categorySearch);
    return categories.filter(cat => 
      normalizeText(cat.title).includes(query) || 
      normalizeText(cat.code).includes(query)
    );
  }, [categories, categorySearch]);

  const categoryCounts = React.useMemo(() => {
    const counts = {};
    if (allDbProducts && Array.isArray(allDbProducts)) {
      allDbProducts.forEach(p => {
        const cat = p.code_category !== undefined ? p.code_category : 
                    (p.Code_category !== undefined ? p.Code_category : 
                    (p.codeCategory !== undefined ? p.codeCategory : p.CodeCategory));
        if (cat !== undefined && cat !== null) {
          const key = String(cat).trim();
          counts[key] = (counts[key] || 0) + 1;
        }
      });
    }
    return counts;
  }, [allDbProducts]);
  const filteredCustomers = allCustomers?.filter(c => {
    const term = normalizeText(customerSearch);
    if (!term) return true;
    
    // تقسیم عبارت جستجو به بخش‌های مختلف (با حذف فاصله‌ها و خط تیره‌ها)
    const tokens = term.split(/[\s\-]+/).filter(t => t.length > 0);
    if (tokens.length === 0) return true;

    const titleNorm = normalizeText(c.title);
    const codeNorm = normalizeText(c.codeTafzil);
    
    // تطابق تمام کلمات جستجو با نام مشتری، یا تطابق کامل با کد
    const matchesTitle = tokens.every(token => titleNorm.includes(token));
    const matchesCode = codeNorm.includes(term);

    return matchesTitle || matchesCode;
  }) || [];

  const filteredRouteCustomers = routeCustomers?.filter(c => {
    const term = normalizeText(routeCustomerSearch);
    if (!term) return true;
    const tokens = term.split(/[\s\-]+/).filter(t => t.length > 0);
    if (tokens.length === 0) return true;
    const titleNorm = normalizeText(c.title);
    const codeNorm = normalizeText(c.codeTafzil);
    const matchesTitle = tokens.every(token => titleNorm.includes(token));
    const matchesCode = codeNorm.includes(term);
    return matchesTitle || matchesCode;
  }) || [];

  const filteredAllCustomers = allCustomers?.filter(c => {
    const term = normalizeText(allCustomerSearch);
    if (!term) return true;
    const tokens = term.split(/[\s\-]+/).filter(t => t.length > 0);
    if (tokens.length === 0) return true;
    const titleNorm = normalizeText(c.title);
    const codeNorm = normalizeText(c.codeTafzil);
    const matchesTitle = tokens.every(token => titleNorm.includes(token));
    const matchesCode = codeNorm.includes(term);
    return matchesTitle || matchesCode;
  }) || [];
  
  const products = React.useMemo(() => {
    if (searchQuery.trim() === '') {
      return allCategoryProducts;
    }
    
    const q = normalizeText(searchQuery);
    const tokens = q.split(/[\s\-]+/).filter(t => t.length > 0);
    if (tokens.length === 0) return allCategoryProducts;

    return allCategoryProducts.filter(p => {
      const name = p.productName || '';
      const code = String(p.productCode || '');
      const nameLower = name.toLowerCase();
      const codeStr = code.toLowerCase();

      // اول مقایسه مستقیم و سریع بدون اجرای ریجکس‌های سنگین
      const directName = tokens.every(token => nameLower.includes(token));
      const directCode = codeStr.includes(q);
      if (directName || directCode) return true;

      // در صورت عدم تطابق مستقیم، مقایسه با تابع نرمال‌ساز سنگین‌تر
      const nameNorm = normalizeText(name);
      const codeNorm = normalizeText(code);
      const matchesName = tokens.every(token => nameNorm.includes(token));
      const matchesCode = codeNorm.includes(q);

      return matchesName || matchesCode;
    });
  }, [allCategoryProducts, searchQuery]);

  // ریست کردن سبد خرید و تنظیمات اولیه در صورت تغییر مشتری
  useEffect(() => {
    if (isOrderLoading) return;
    if (editingOrder && selectedCustomer && String(selectedCustomer.codeTafzil) === String(editingOrder.CodeTafzil)) {
      return;
    }
    setCart({});
    setPaymentMethod('');
    setNotes('');
    setSelectedCategory(null);
    if (selectedCustomer) {
      setOrderingName(selectedCustomer.title || '');
      setActiveStep('header');
    } else {
      setOrderingName('');
      setActiveStep('header');
    }
  }, [selectedCustomer, editingOrder, isOrderLoading]);

  // توابع کنترل مقدار و تعداد سبد خرید
  const updateCartQty = (product, qty) => {
    const q = Math.max(0, parseFloat(qty) || 0);
    const ratio = product.ratio || 1;
    const meg = q * ratio; // محاسبه خودکار مقدار بر اساس ضریب کارتن

    if (q === 0) {
      const newCart = { ...cart };
      delete newCart[product.Id];
      setCart(newCart);
    } else {
      setCart({
        ...cart,
        [product.Id]: {
          quantity: q,
          meghdar: meg,
          product
        }
      });
    }
  };

  const updateCartMeg = (product, meg) => {
    const m = Math.max(0, parseFloat(meg) || 0);
    const ratio = product.ratio || 1;
    const q = m / ratio; // محاسبه تعداد بر اساس ضریب

    if (m === 0) {
      const newCart = { ...cart };
      delete newCart[product.Id];
      setCart(newCart);
    } else {
      setCart({
        ...cart,
        [product.Id]: {
          quantity: parseFloat(q.toFixed(2)),
          meghdar: m,
          product
        }
      });
    }
  };

  // محاسبات سبد خرید
  const cartItems = Object.values(cart);
  const totalItemsCount = cartItems.length;
  
  const cartSummary = cartItems.reduce((sum, item) => {
    const basePrice = item.product.basePrice || 0;
    const taxOnValueAdded = item.product.taxOnValueAdded || 0;
    const price = item.meghdar * basePrice;
    const tax = (price * taxOnValueAdded) / 100;
    const itemTotal = price + tax;
    const qty = parseFloat(item.quantity) || 0;

    return {
      subtotal: sum.subtotal + price,
      tax: sum.tax + tax,
      total: sum.total + itemTotal,
      cartons: sum.cartons + qty
    };
  }, { subtotal: 0, tax: 0, total: 0, cartons: 0 });

  const handleSubmitOrder = async () => {
    if (!selectedCustomer) {
      alert('لطفاً مشتری را انتخاب کنید.');
      return;
    }
    if (paymentMethod === '' || paymentMethod === null || paymentMethod === undefined) {
      alert('لطفاً نحوه تسویه را انتخاب کنید.');
      return;
    }

    setLoading(true);

    // ۱. استخراج اطلاعات تسویه حساب
    const selectedPM = paymentMethods.find(pm => pm.code.toString() === paymentMethod.toString());
    const methodTitle = selectedPM ? selectedPM.title : 'نامشخص';

    // ۲. تولید شماره سفارش جدید یا استفاده از شماره سفارش در حال ویرایش
    let nextShomare;
    if (editingOrder) {
      nextShomare = editingOrder.Shomare;
    } else {
      const existingOrders = await db.orders.toArray();
      const maxShomare = existingOrders.reduce((max, o) => Math.max(max, o.Shomare || 0), 0);
      nextShomare = maxShomare + 1;
    }

    const timestamp = moment().format('jYYYY/jMM/jDD HH:mm:ss');

    const saveOrder = async (lat, lon) => {
      try {
        const orderRows = cartItems.map(item => {
          const basePrice = item.product.basePrice || 0;
          const taxOnValueAdded = item.product.taxOnValueAdded || 0;
          const price = item.meghdar * basePrice;
          const tax = (price * taxOnValueAdded) / 100;
          const priceTotal = price + tax;

          return {
            productCode: item.product.productCode,
            productName: item.product.productName,
            ratio: item.product.ratio || 1,
            taxOnValueAdded: taxOnValueAdded,
            basePrice: basePrice,
            minPrice: item.product.minPrice || 0,
            maxPrice: item.product.maxPrice || 0,
            unitName: item.product.unitName || '',
            unitValue: item.product.unitValue || '',
            Quantity: item.quantity,
            Meghdar: item.meghdar,
            Price: price,
            Discount: 0,
            PriceKhales: price,
            avarez: tax,
            priceTotal: priceTotal,
            CodeTafzil: selectedCustomer.codeTafzil,
            TitleTafzil: selectedCustomer.title,
            DateInsert: timestamp,
            Shomare: nextShomare,
            CodeTabaghe: selectedCustomer.codeTabaghe || 0,
            NameTabaghe: selectedCustomer.nameTabaghe || '',
            latOrder: lat,
            lonOrder: lon,
            Sharh: notes,
            Codekarbar: parseInt(user.code),
            ShomareInServer: 0, // 0 یعنی ارسال نشده
            OrderingName: orderingName || selectedCustomer.title,
            codeNahveT: parseInt(paymentMethod),
            nameNahveT: methodTitle,
            userPrice: 0
          };
        });

        // اگر در حال ویرایش هستیم، رکوردهای قبلی این سفارش محلی را حذف می‌کنیم
        if (editingOrder) {
          await db.orders.where('Shomare').equals(editingOrder.Shomare).delete();
        }

        // ذخیره اقلام سفارش در دیتابیس محلی Dexie
        await db.orders.bulkAdd(orderRows);
        setAssignedOrderNumber(nextShomare);

        setSuccess(true);
        setLoading(false);
      } catch (err) {
        console.error('Error saving order:', err);
        alert('خطا در ثبت سفارش.');
        setLoading(false);
      }
    };

    // دریافت موقعیت مکانی جی‌پی‌اس برای سفارش
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          await saveOrder(position.coords.latitude.toString(), position.coords.longitude.toString());
        },
        async () => {
          console.warn('GPS coordinates failed, submitting without location.');
          await saveOrder('', '');
        },
        { enableHighAccuracy: true, timeout: 5000 }
      );
    } else {
      await saveOrder('', '');
    }
  };

  return (
    <div className="order-placement-screen-container fade-in">
      <style>{`
        .order-placement-screen-container {
          height: 100%;
          display: flex;
          flex-direction: column;
          width: 100%;
          overflow-x: hidden;
          font-family: inherit;
          direction: rtl;
        }

        /* Modern Segmented Steps Control */
        .steps-segmented-control {
          display: flex;
          background: var(--bg-secondary);
          padding: 4px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border-color);
          margin-bottom: 14px;
          gap: 4px;
        }

        .step-pill-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px;
          font-size: 12px;
          font-weight: 700;
          border-radius: var(--radius-sm);
          border: none;
          background: transparent;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .step-pill-btn.active {
          background: var(--bg-primary);
          color: var(--primary);
          box-shadow: var(--shadow-sm);
        }

        .step-pill-btn:disabled {
          opacity: 0.35;
          cursor: not-allowed;
        }

        .step-badge {
          font-size: 9.5px;
          padding: 1px 6px;
          border-radius: var(--radius-full);
          font-weight: 700;
          background: var(--bg-tertiary);
          color: var(--text-secondary);
        }
        .step-pill-btn.active .step-badge {
          background: var(--primary);
          color: #fff;
        }

        /* Main Container Cards */
        .step-content-card {
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 18px;
          padding: 16px;
          box-shadow: var(--shadow-sm);
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-bottom: 12px;
        }

        /* Customer Picker / Profile Card */
        .customer-picker-container {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .customer-selector-placeholder-card {
          border: 1.5px dashed var(--border-color);
          border-radius: 14px;
          padding: 18px;
          text-align: center;
          background: rgba(var(--primary-rgb), 0.01);
          color: var(--text-secondary);
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
        }

        .customer-actions-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 8px;
          width: 100%;
          margin-top: 10px;
        }

        .customer-picker-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 10px 6px;
          font-size: 11px;
          font-weight: 700;
          border-radius: 12px;
          border: 1.5px solid var(--border-color);
          background: var(--bg-primary);
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .customer-picker-btn:hover {
          background: var(--bg-tertiary);
          border-color: var(--text-muted);
          color: var(--text-primary);
        }

        .customer-profile-card {
          background: linear-gradient(135deg, rgba(var(--primary-rgb), 0.05), rgba(var(--primary-rgb), 0.01));
          border: 1.5px solid var(--primary);
          border-radius: 16px;
          padding: 14px;
          position: relative;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .customer-profile-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
        }

        .customer-profile-title {
          font-size: 14.5px;
          font-weight: 850;
          color: var(--primary);
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .customer-profile-code {
          font-size: 11px;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .customer-profile-detail {
          font-size: 11.5px;
          color: var(--text-secondary);
          line-height: 1.5;
        }

        .customer-profile-actions {
          display: flex;
          gap: 8px;
          margin-top: 6px;
          border-top: 1px dashed var(--border-color);
          padding-top: 10px;
        }

        .customer-card-mini-btn {
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 4px;
          padding: 6px 10px;
          font-size: 11px;
          font-weight: 700;
          border-radius: 8px;
          border: 1.5px solid var(--border-color);
          background: var(--bg-secondary);
          color: var(--text-secondary);
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .customer-card-mini-btn:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
        }

        /* Modernized Form Inputs */
        .modern-input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
        }

        .modern-input-icon {
          position: absolute;
          right: 14px;
          color: var(--text-muted);
          display: flex;
          align-items: center;
        }

        .modern-input-field {
          width: 100%;
          padding: 11px 40px 11px 16px;
          font-size: 13px;
          border-radius: var(--radius-md);
          border: 1.5px solid var(--border-color);
          background-color: var(--bg-primary);
          color: var(--text-primary);
          outline: none;
          transition: all var(--transition-fast);
        }

        .modern-input-field:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-glow);
        }

        .modern-textarea-field {
          width: 100%;
          padding: 11px 16px;
          font-size: 13px;
          border-radius: var(--radius-md);
          border: 1.5px solid var(--border-color);
          background-color: var(--bg-primary);
          color: var(--text-primary);
          outline: none;
          resize: vertical;
          transition: all var(--transition-fast);
        }

        .modern-textarea-field:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px var(--primary-glow);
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
          max-height: 85vh;
          box-shadow: var(--shadow-lg);
          border: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
          gap: 14px;
          overflow-y: auto;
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
          font-size: 14.5px;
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

        /* Catalog Layout Styling */
        .catalog-summary-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 8px 12px;
          background: var(--bg-secondary);
          border-radius: 10px;
          border: 1px solid var(--border-color);
          margin-bottom: 8px;
        }

        /* Product Catalog Cards */
        .catalog-product-list-card {
          margin: 0;
          padding: 12px;
          display: flex;
          gap: 12px;
          align-items: center;
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          box-shadow: var(--shadow-sm);
        }

        .catalog-product-grid-card {
          margin: 0;
          padding: 10px;
          display: flex;
          flex-direction: column;
          gap: 8px;
          background: var(--bg-secondary);
          border: 1px solid var(--border-color);
          border-radius: 14px;
          box-shadow: var(--shadow-sm);
          justify-content: space-between;
        }

        .counter-round-btn {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          border: 1.5px solid var(--border-color);
          background: var(--bg-primary);
          color: var(--text-primary);
          font-size: 13px;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .counter-round-btn:hover {
          background: var(--bg-tertiary);
        }

        .counter-round-btn-primary {
          width: 26px;
          height: 26px;
          border-radius: 50%;
          background: var(--primary);
          color: #fff;
          border: none;
          font-size: 13px;
          font-weight: bold;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all var(--transition-fast);
        }

        .counter-round-btn-primary:hover {
          transform: scale(1.05);
        }

        /* Catalog Bottom Cart Bar */
        .catalog-bottom-cart-bar {
          padding: 12px 16px;
          background: var(--bg-secondary);
          border-top: 1px solid var(--border-color);
          box-shadow: 0 -6px 16px rgba(0, 0, 0, 0.05);
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 8px;
          border-radius: 16px 16px 0 0;
        }

        /* Category Selection Buttons Grid */
        .category-select-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(130px, 1fr));
          gap: 12px;
        }

        .category-select-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 16px 12px;
          border-radius: 16px;
          border: 1px solid var(--border-color);
          background: var(--bg-secondary);
          color: var(--text-primary);
          cursor: pointer;
          box-shadow: var(--shadow-sm);
          transition: all var(--transition-fast);
          height: 100px;
        }

        .category-select-card:hover {
          transform: translateY(-2px);
          box-shadow: var(--shadow-md);
          border-color: rgba(var(--primary-rgb), 0.3);
        }

        /* Action Row Buttons */
        .footer-action-row {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }

        .placement-btn-outline {
          background: var(--bg-primary);
          border: 1.5px solid var(--border-color);
          color: var(--text-secondary);
        }
        .placement-btn-outline:hover {
          background: var(--bg-tertiary);
          color: var(--text-primary);
          border-color: var(--text-muted);
        }

        .placement-btn-primary {
          background: linear-gradient(135deg, var(--primary), var(--primary-hover));
          color: #fff;
          box-shadow: 0 4px 12px var(--primary-glow);
        }
        .placement-btn-primary:hover {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px var(--primary-glow);
        }

        .placement-btn-danger-outline {
          background: transparent;
          border: 1.5px solid rgba(239, 68, 68, 0.2);
          color: var(--danger);
        }
        .placement-btn-danger-outline:hover {
          background: rgba(239, 68, 68, 0.06);
          border-color: var(--danger);
        }
      `}</style>

      {success ? (
        // پیام ثبت موفقیت‌آمیز
        <div className="step-content-card fade-in" style={{ padding: '30px', textAlign: 'center', margin: 'auto', maxWidth: '400px' }}>
          <div style={{ fontSize: '50px', marginBottom: '12px' }}>🎉</div>
          <h3 style={{ color: 'var(--secondary)', fontWeight: '800', marginBottom: '8px' }}>سفارش با موفقیت ثبت شد</h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            شماره سفارش اختصاص یافته محلی: <strong>{assignedOrderNumber}</strong>
          </p>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={() => {
              resetForm();
              onNavigate('order-placement');
            }} className="btn placement-btn-primary" style={{ flex: 1 }}>
              ثبت سفارش جدید
            </button>
            <button onClick={() => onNavigate('order-list')} className="btn placement-btn-outline" style={{ flex: 1 }}>
              لیست سفارشات
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* تب‌های مراحل: اطلاعات اولیه، کاتالوگ و تسویه */}
          <div className="steps-segmented-control">
            <button
              type="button"
              onClick={() => setActiveStep('header')}
              className={`step-pill-btn ${activeStep === 'header' ? 'active' : ''}`}
            >
              <Icons.FileText width="14" height="14" />
              <span>اطلاعات اولیه</span>
            </button>
            <button
              type="button"
              disabled={!selectedCustomer || paymentMethod === '' || paymentMethod === null || paymentMethod === undefined}
              onClick={() => setActiveStep('catalog')}
              className={`step-pill-btn ${activeStep === 'catalog' ? 'active' : ''}`}
            >
              <Icons.Box width="14" height="14" />
              <span>کاتالوگ</span>
              <span className="step-badge">{totalItemsCount}</span>
            </button>
            <button
              type="button"
              disabled={!selectedCustomer || paymentMethod === '' || paymentMethod === null || paymentMethod === undefined || totalItemsCount === 0}
              onClick={() => setActiveStep('checkout')}
              className={`step-pill-btn ${activeStep === 'checkout' ? 'active' : ''}`}
            >
              <Icons.CreditCard width="14" height="14" />
              <span>تایید و ثبت</span>
            </button>
          </div>

          {activeStep === 'header' ? (
            // نمای دریافت اطلاعات اولیه سفارش
            <div className="step-content-card fade-in">
              {/* فیلد انتخاب مشتری */}
              <div className="customer-picker-container">
                <label className="input-label" style={{ fontWeight: '700' }}>مشتری سفارش فاکتور*</label>
                
                {!selectedCustomer ? (
                  <div className="customer-selector-placeholder-card">
                    <Icons.User width="28" height="28" style={{ color: 'var(--text-muted)', marginBottom: '4px' }} />
                    <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>مشتری سفارش‌دهنده را مشخص کنید</span>
                    <div className="customer-actions-grid">
                      <button
                        type="button"
                        onClick={() => {
                          setRouteCustomerSearch('');
                          setShowRouteCustomersModal(true);
                        }}
                        className="customer-picker-btn"
                      >
                        <Icons.MapPin style={{ color: '#10b981' }} />
                        <span>مسیر امروز</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAllCustomerSearch('');
                          setShowAllCustomersModal(true);
                        }}
                        className="customer-picker-btn"
                      >
                        <Icons.Search style={{ color: '#3b82f6' }} />
                        <span>جستجوی کل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNewCustTitle('');
                          setNewCustStoreName('');
                          setNewCustAddress('');
                          setNewCustTel('');
                          setNewCustMobile('');
                          setNewCustCodeMelli('');
                          setNewCustGroupCode('');
                          setNewCustNotes('');
                          setNewCustLat('');
                          setNewCustLon('');
                          setShowNewCustomerModal(true);
                        }}
                        className="customer-picker-btn"
                      >
                        <Icons.UserPlus style={{ color: '#ef4444' }} />
                        <span>مشتری جدید</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="customer-profile-card">
                    <div className="customer-profile-header">
                      <h4 className="customer-profile-title">
                        <Icons.User width="15" height="15" />
                        {selectedCustomer.title}
                      </h4>
                      <span className="customer-profile-code">کد: {selectedCustomer.codeTafzil}</span>
                    </div>
                    {selectedCustomer.address && (
                      <p className="customer-profile-detail">
                        <strong>آدرس:</strong> {selectedCustomer.address}
                      </p>
                    )}
                    {selectedCustomer.tel && (
                      <p className="customer-profile-detail">
                        <strong>تلفن:</strong> {selectedCustomer.tel}
                      </p>
                    )}
                    <div className="customer-profile-actions">
                      <button
                        type="button"
                        onClick={() => {
                          if (totalItemsCount > 0) {
                            alert('امکان تغییر مشتری پس از انتخاب کالا وجود ندارد. ابتدا سبد خرید را خالی کنید.');
                            return;
                          }
                          setSelectedCustomer(null);
                        }}
                        className="customer-card-mini-btn"
                      >
                        🔄 تغییر مشتری
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowStatementModal(true)}
                        className="customer-card-mini-btn"
                      >
                        صورتحساب
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* نام شخص سفارش دهنده */}
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>👤 نام سفارش دهنده</label>
                <div className="modern-input-wrapper">
                  <span className="modern-input-icon"><Icons.User width="14" height="14" /></span>
                  <input
                    type="text"
                    className="modern-input-field"
                    value={orderingName}
                    onChange={(e) => setOrderingName(e.target.value)}
                    placeholder="نام شخص سفارش دهنده..."
                  />
                </div>
              </div>

              {/* نحوه تسویه فاکتور */}
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>💳 نحوه تسویه فاکتور*</label>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(true)}
                  className="modern-input-field"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    backgroundColor: 'var(--bg-primary)',
                    border: '1.5px solid var(--border-color)',
                    borderRadius: 'var(--radius-md)',
                    cursor: 'pointer',
                    textAlign: 'right',
                    color: paymentMethod ? 'var(--text-primary)' : 'var(--text-muted)',
                    fontWeight: paymentMethod ? '700' : '400',
                    fontFamily: 'inherit',
                    height: 'auto'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Icons.CreditCard width="14" height="14" />
                    {paymentMethod
                      ? paymentMethods?.find(pm => pm.code.toString() === paymentMethod.toString())?.title || 'انتخاب شده' 
                      : 'انتخاب نحوه تسویه حساب...'}
                  </span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>▼</span>
                </button>
              </div>

              {/* شرح و توضیحات */}
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>📝 شرح و توضیحات سفارش</label>
                <textarea
                  className="modern-textarea-field"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows="3"
                  placeholder="توضیحات مربوط به حمل، زمان تحویل و غیره..."
                />
              </div>

              {/* دکمه‌های کنترلی انتهای مرحله اول */}
              <div className="footer-action-row">
                <button
                  type="button"
                  disabled={!selectedCustomer || !paymentMethod}
                  onClick={() => {
                    setSelectedCategory(null);
                    setActiveStep('catalog');
                  }}
                  className="btn placement-btn-primary"
                  style={{ flex: 1.6, padding: '12px' }}
                >
                  📦 شروع انتخاب کالا (کاتالوگ)
                </button>

                <button
                  type="button"
                  disabled={!selectedCustomer}
                  onClick={() => {
                    setSelectedNotOrderingReason('');
                    setNotOrderingNotes('');
                    setShowNotOrderingModal(true);
                  }}
                  className="btn placement-btn-danger-outline"
                  style={{ flex: 0.8, padding: '12px' }}
                >
                  🚫 عدم سفارش
                </button>
              </div>
            </div>
          ) : activeStep === 'catalog' ? (
            selectedCategory === null ? (
              // انتخاب دسته‌بندی کالا
              <div className="step-content-card fade-in" style={{ overflowY: 'auto' }}>
                <div style={{ textAlign: 'center', marginBottom: '8px' }}>
                  <Icons.Box width="36" height="36" style={{ color: 'var(--primary)', marginBottom: '8px' }} />
                  <h3 style={{ fontSize: '15px', fontWeight: '850', color: 'var(--text-primary)' }}>انتخاب گروه کالایی</h3>
                  <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                    لطفاً گروه کالای مورد نظر را جهت ورود به کاتالوگ انتخاب کنید.
                  </p>
                </div>

                {/* جستجوی دسته‌بندی */}
                <div style={{ marginBottom: '16px' }}>
                  <div className="modern-input-wrapper">
                    <span className="modern-input-icon"><Icons.Search width="14" height="14" /></span>
                    <input
                      type="text"
                      className="modern-input-field"
                      placeholder="جستجوی گروه کالایی..."
                      value={categorySearch}
                      onChange={(e) => setCategorySearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="category-select-grid">
                  {/* دکمه همه گروه‌ها */}
                  {!categorySearch && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('')}
                      className="category-select-card"
                      style={{ borderStyle: 'dashed' }}
                    >
                      <span style={{ fontSize: '24px', marginBottom: '4px' }}>📦</span>
                      <span style={{ fontWeight: '800', fontSize: '12.5px' }}>همه کالاها ({allDbProducts?.length || 0})</span>
                    </button>
                  )}

                  {filteredCategories.length === 0 ? (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '20px', color: 'var(--text-muted)', fontSize: '12px' }}>
                      گروه کالایی یافت نشد.
                    </div>
                  ) : (
                    filteredCategories.map(cat => (
                      <button
                        key={cat.code}
                        type="button"
                        onClick={() => setSelectedCategory(cat.code)}
                        className="category-select-card"
                      >
                        <span style={{ fontSize: '24px', marginBottom: '4px' }}>🏷️</span>
                        <span style={{ 
                          fontWeight: '800', 
                          fontSize: '12px', 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis', 
                          width: '100%', 
                          whiteSpace: 'nowrap',
                          textAlign: 'center'
                         }}>
                          {cat.title} ({categoryCounts[String(cat.code).trim()] || 0})
                        </span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            ) : (
              // کاتالوگ کالاها
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* هدر کاتالوگ */}
                <div className="catalog-summary-bar">
                  <span style={{ fontSize: '11.5px', color: 'var(--text-secondary)' }}>
                    🏷️ کلاس فاکتور: <strong>{selectedCustomer.nameTabaghe || (selectedCustomer.codeTabaghe === 0 ? 'پایه عمومی' : 'کد ' + selectedCustomer.codeTabaghe)}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory(null)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: 'var(--primary)',
                      fontSize: '11px',
                      fontWeight: '800',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    🔄 تعویض گروه کالا
                  </button>
                </div>
              
                {/* جستجو و تغییر نما */}
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '10px' }}>
                  <div className="modern-input-wrapper" style={{ flex: 1 }}>
                    <span className="modern-input-icon"><Icons.Search width="14" height="14" /></span>
                    <input 
                      type="text" 
                      className="modern-input-field" 
                      placeholder="جستجوی کالا بر اساس نام یا کد..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const nextMode = viewMode === 'list' ? 'grid' : 'list';
                      setViewMode(nextMode);
                      localStorage.setItem('orderViewMode', nextMode);
                    }}
                    className="btn placement-btn-outline"
                    style={{
                      padding: '0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '10px',
                      width: '40px',
                      height: '40px',
                      flexShrink: 0
                    }}
                  >
                    {viewMode === 'list' ? '🎛️' : '☰'}
                  </button>
                </div>

                {/* لیست محصولات */}
                <div style={{
                  flex: 1, 
                  overflowY: 'auto', 
                  display: 'grid',
                  gridTemplateColumns: viewMode === 'list' ? '1fr' : 'repeat(auto-fill, minmax(140px, 1fr))',
                  gap: '10px',
                  padding: '2px 4px',
                  alignContent: 'start'
                }}>
                  {products?.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '13px' }}>
                      کالایی یافت نشد.
                    </div>
                  ) : (
                    products.slice(0, visibleProductsCount).map((product) => {
                      const cartItem = cart[product.Id] || { quantity: '', meghdar: '' };
                      const hasImg = product.imageUrl && product.imageUrl !== 'null';
                      const imageSrc = hasImg ? `${imageHost}/img/product/${product.imageUrl}` : '/assets/sinalogo.png';

                      if (viewMode === 'list') {
                        return (
                          <div key={product.Id} className="catalog-product-list-card" style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                            <img 
                              src={imageSrc} 
                              alt={product.productName} 
                              style={{ width: '64px', height: '64px', borderRadius: '10px', objectFit: 'cover', backgroundColor: '#f1f5f9', marginTop: '2px' }}
                              onError={(e) => { e.target.src = '/assets/sinalogo.png'; }}
                            />
                            
                            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                              <div>
                                <h4 style={{ fontSize: '13px', fontWeight: '750', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)', margin: 0 }}>
                                  {product.productName}
                                </h4>
                                <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '3px' }}>
                                  <span>کد: {product.productCode}</span>
                                  <span>موجودی: <strong style={{ color: product.remaining <= 0 ? 'var(--danger)' : 'var(--secondary)' }}>{product.remaining} {product.unitName}</strong></span>
                                </div>
                                <div style={{ fontSize: '13px', fontWeight: '850', color: 'var(--primary)', marginTop: '4px' }}>
                                  {(product.basePrice || 0).toLocaleString()} <span style={{ fontSize: '9px', fontWeight: 'normal' }}>ریال</span>
                                </div>
                              </div>

                              {/* فیلدهای کنترل سبد خرید - قرارگیری در زیر اطلاعات جهت پیشگیری از اسکرول خوردن */}
                              <div style={{ 
                                display: 'flex', 
                                alignItems: 'center', 
                                justifyContent: 'space-between', 
                                gap: '10px', 
                                paddingTop: '8px',
                                borderTop: '1px dashed var(--border-color)',
                                width: '100%'
                              }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const currentQty = parseFloat(cartItem.quantity) || 0;
                                      if (currentQty > 0) updateCartQty(product, currentQty - 1);
                                    }}
                                    className="counter-round-btn"
                                  >
                                    <Icons.Minus width="10" height="10" />
                                  </button>
                                  
                                  <input 
                                    type="number"
                                    className="modern-input-field"
                                    style={{ 
                                      width: '36px', 
                                      padding: '4px 2px', 
                                      fontSize: '12px', 
                                      textAlign: 'center',
                                      fontWeight: '700',
                                      height: '26px'
                                    }}
                                    value={cartItem.quantity}
                                    placeholder="0"
                                    onChange={(e) => updateCartQty(product, e.target.value)}
                                  />

                                  <button
                                    type="button"
                                    onClick={() => {
                                      const currentQty = parseFloat(cartItem.quantity) || 0;
                                      updateCartQty(product, currentQty + 1);
                                    }}
                                    className="counter-round-btn-primary"
                                  >
                                    <Icons.Plus width="10" height="10" />
                                  </button>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', width: '110px' }}>
                                  <span style={{ fontSize: '9px', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>مقدار:</span>
                                  <input 
                                    type="number"
                                    className="modern-input-field"
                                    style={{ 
                                      flex: 1, 
                                      padding: '4px 2px', 
                                      fontSize: '11px', 
                                      textAlign: 'center',
                                      height: '24px'
                                    }}
                                    value={cartItem.meghdar}
                                    placeholder="0"
                                    onChange={(e) => updateCartMeg(product, e.target.value)}
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      } else {
                        return (
                          <div key={product.Id} className="catalog-product-grid-card">
                            <div style={{ position: 'relative', width: '100%', paddingTop: '100%', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#f1f5f9' }}>
                              <img 
                                src={imageSrc} 
                                alt={product.productName} 
                                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={(e) => { e.target.src = '/assets/sinalogo.png'; }}
                              />
                            </div>

                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', marginTop: '6px' }}>
                              <div>
                                <h4 style={{ fontSize: '11.5px', fontWeight: '750', overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', minHeight: '30px', lineHeight: '1.35', color: 'var(--text-primary)' }}>
                                  {product.productName}
                                </h4>
                                <div style={{ fontSize: '9.5px', color: 'var(--text-secondary)', display: 'flex', justifyContent: 'space-between', marginTop: '4px' }}>
                                  <span>کد: {product.productCode}</span>
                                  <span>موجودی: <strong>{product.remaining}</strong></span>
                                </div>
                              </div>

                              <div style={{ marginTop: '6px' }}>
                                <div style={{ fontSize: '12px', fontWeight: '850', color: 'var(--primary)', marginBottom: '6px', textAlign: 'center' }}>
                                  {(product.basePrice || 0).toLocaleString()} ریال
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const currentQty = parseFloat(cartItem.quantity) || 0;
                                        if (currentQty > 0) updateCartQty(product, currentQty - 1);
                                      }}
                                      className="counter-round-btn"
                                    >
                                      -
                                    </button>
                                    <input 
                                      type="number"
                                      className="modern-input-field"
                                      style={{ 
                                        width: '32px', 
                                        padding: '2px', 
                                        fontSize: '11px', 
                                        textAlign: 'center',
                                        fontWeight: '700',
                                        height: '24px'
                                      }}
                                      value={cartItem.quantity}
                                      placeholder="0"
                                      onChange={(e) => updateCartQty(product, e.target.value)}
                                    />
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const currentQty = parseFloat(cartItem.quantity) || 0;
                                        updateCartQty(product, currentQty + 1);
                                      }}
                                      className="counter-round-btn-primary"
                                    >
                                      +
                                    </button>
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                    <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>مقدار:</span>
                                    <input 
                                      type="number"
                                      className="modern-input-field"
                                      style={{ 
                                        flex: 1, 
                                        padding: '2px', 
                                        fontSize: '10.5px', 
                                        textAlign: 'center',
                                        height: '22px'
                                      }}
                                      value={cartItem.meghdar}
                                      placeholder="0"
                                      onChange={(e) => updateCartMeg(product, e.target.value)}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      }
                    })
                  )}
                  {products.length > visibleProductsCount && (
                    <button
                      type="button"
                      onClick={() => setVisibleProductsCount(prev => prev + 40)}
                      className="btn placement-btn-outline"
                      style={{
                        gridColumn: '1 / -1',
                        padding: '10px',
                        margin: '10px 0 20px 0',
                        fontSize: '12px',
                        fontWeight: '700',
                        borderRadius: '10px'
                      }}
                    >
                      🔄 نمایش کالاهای بیشتر (نمایش {visibleProductsCount} از {products.length})
                    </button>
                  )}
                </div>

                {/* نوار سبد خرید سریع پایین صفحه کاتالوگ */}
                <div className="catalog-bottom-cart-bar">
                  <div>
                    <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', marginBottom: '2px' }}>
                      <span>تعداد اقلام: <strong>{totalItemsCount} ردیف</strong></span>
                      <span style={{ margin: '0 6px', color: 'var(--border-color)' }}>|</span>
                      <span>کارتن کل: <strong>{cartSummary.cartons}</strong></span>
                    </div>
                    <div style={{ fontSize: '15px', fontWeight: '900', color: 'var(--secondary)' }}>
                      {cartSummary.total.toLocaleString()} <span style={{ fontSize: '10px', fontWeight: 'normal' }}>ریال</span>
                    </div>
                  </div>
                  
                  <button 
                    onClick={() => setActiveStep('checkout')}
                    disabled={totalItemsCount === 0}
                    className="btn placement-btn-primary"
                    style={{ 
                      padding: '10px 18px', 
                      fontSize: '13px', 
                      fontWeight: 'bold', 
                      borderRadius: '10px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <span>تایید سبد خرید</span>
                    <Icons.ChevronLeft width="14" height="14" />
                  </button>
                </div>
              </div>
            )
          ) : (
            // مرحله نهایی‌سازی و تسویه حساب
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto', gap: '14px' }}>
              
              {/* خلاصه اقلام فاکتور */}
              <div className="step-content-card">
                <h3 style={{ fontSize: '13px', fontWeight: '850', marginBottom: '10px', borderBottom: '1.5px dashed var(--border-color)', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Icons.Box width="14" height="14" style={{ color: 'var(--primary)' }} />
                  خلاصه اقلام سفارش
                </h3>
                
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto', paddingLeft: '4px' }}>
                  {cartItems.map((item) => {
                    const price = item.meghdar * (item.product.basePrice || 0);
                    return (
                      <div 
                        key={item.product.Id} 
                        style={{ 
                          display: 'flex', 
                          alignItems: 'center', 
                          justifyContent: 'space-between', 
                          fontSize: '12px',
                          padding: '8px 10px',
                          borderRadius: '10px',
                          backgroundColor: 'var(--bg-primary)',
                          border: '1px solid var(--border-color)',
                          gap: '8px'
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontWeight: '750', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-primary)' }}>
                            {item.product.productName}
                          </div>
                          <div style={{ fontSize: '10.5px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                            {price.toLocaleString()} ریال
                          </div>
                        </div>
                        
                        {/* کنترل مستقیم تعداد در فاکتور نهایی */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product, (parseFloat(item.quantity) || 0) - 1)}
                            className="counter-round-btn"
                          >
                            -
                          </button>
                          
                          <span style={{ minWidth: '20px', textAlign: 'center', fontWeight: '800', fontSize: '12px' }}>
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product, (parseFloat(item.quantity) || 0) + 1)}
                            className="counter-round-btn-primary"
                            style={{ width: '22px', height: '22px', fontSize: '11px' }}
                          >
                            +
                          </button>

                          <button
                            type="button"
                            onClick={() => updateCartQty(item.product, 0)}
                            className="placement-btn-danger-outline"
                            style={{
                              padding: '4px',
                              border: 'none',
                              background: 'none',
                              cursor: 'pointer',
                              display: 'flex',
                              alignItems: 'center',
                              marginRight: '2px'
                            }}
                            title="حذف"
                          >
                            <Icons.Trash width="13" height="13" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ borderTop: '1.5px dashed var(--border-color)', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>جمع ناخالص سفارش:</span>
                    <span>{cartSummary.subtotal.toLocaleString()} ریال</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--danger)' }}>
                    <span>مالیات و عوارض ارزش افزوده:</span>
                    <span>+{cartSummary.tax.toLocaleString()} ریال</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: '900', color: 'var(--secondary)', paddingTop: '6px', borderTop: '1px solid var(--border-color)' }}>
                    <span>مبلغ قابل پرداخت فاکتور:</span>
                    <span>{cartSummary.total.toLocaleString()} ریال</span>
                  </div>
                </div>
              </div>

              {/* فرم تسویه و جزئیات نهایی */}
              <div className="step-content-card">
                <div className="input-group">
                  <label className="input-label" style={{ fontWeight: '700' }}>👤 نام سفارش دهنده</label>
                  <div className="modern-input-wrapper">
                    <span className="modern-input-icon"><Icons.User width="14" height="14" /></span>
                    <input
                      type="text"
                      className="modern-input-field"
                      value={orderingName}
                      onChange={(e) => setOrderingName(e.target.value)}
                      placeholder="نام شخص سفارش دهنده..."
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label" style={{ fontWeight: '700' }}>💳 نحوه تسویه حساب فاکتور*</label>
                  <button
                    type="button"
                    onClick={() => setShowPaymentModal(true)}
                    className="modern-input-field"
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      backgroundColor: 'var(--bg-primary)',
                      border: '1.5px solid var(--border-color)',
                      borderRadius: 'var(--radius-md)',
                      cursor: 'pointer',
                      textAlign: 'right',
                      color: paymentMethod ? 'var(--text-primary)' : 'var(--text-muted)',
                      fontWeight: paymentMethod ? '700' : '400',
                      fontFamily: 'inherit',
                      height: 'auto'
                    }}
                  >
                    <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Icons.CreditCard width="14" height="14" />
                      {paymentMethod
                        ? paymentMethods?.find(pm => pm.code.toString() === paymentMethod.toString())?.title || 'انتخاب شده' 
                        : 'انتخاب نحوه تسویه حساب...'}
                    </span>
                    <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>▼</span>
                  </button>
                </div>

                <div className="input-group">
                  <label className="input-label" style={{ fontWeight: '700' }}>توضیحات و شرح سفارش</label>
                  <textarea
                    className="modern-textarea-field"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows="2"
                    placeholder="توضیحات حمل کالا، زمان تحویل و..."
                  />
                </div>
              </div>

              {/* دکمه نهایی ثبت سفارش */}
              <div style={{ marginTop: 'auto', display: 'flex', gap: '8px', paddingBottom: '6px' }}>
                <button
                  onClick={handleSubmitOrder}
                  disabled={loading}
                  className="btn placement-btn-primary"
                  style={{ flex: 2, padding: '12px', fontSize: '14px', fontWeight: '800' }}
                >
                  {loading ? '🔄 در حال ثبت سفارش...' : '✅ ثبت نهایی سفارش فروش'}
                </button>
                <button
                  onClick={() => setActiveStep('catalog')}
                  disabled={loading}
                  className="btn placement-btn-outline"
                  style={{ flex: 1, padding: '12px' }}
                >
                  بازگشت
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* پاپ‌آپ انتخاب نحوه تسویه حساب */}
      {showPaymentModal && (
        <div className="modal-overlay" onClick={() => setShowPaymentModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Icons.CreditCard />
                <span>انتخاب نحوه تسویه حساب</span>
              </h3>
              <button 
                type="button" 
                onClick={() => setShowPaymentModal(false)}
                className="modal-close-btn"
              >
                ✕
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '300px', overflowY: 'auto' }}>
              {paymentMethods?.map(pm => {
                const isSelected = paymentMethod !== '' && paymentMethod !== null && paymentMethod !== undefined && paymentMethod.toString() === pm.code.toString();
                return (
                  <button
                    key={pm.code}
                    type="button"
                    onClick={() => {
                      setPaymentMethod(pm.code);
                      setShowPaymentModal(false);
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 16px',
                      borderRadius: '10px',
                      border: '1.5px solid ' + (isSelected ? 'var(--primary)' : 'var(--border-color)'),
                      backgroundColor: isSelected ? 'var(--primary-glow)' : 'var(--bg-primary)',
                      color: isSelected ? 'var(--primary)' : 'var(--text-primary)',
                      fontWeight: isSelected ? '800' : '600',
                      fontSize: '13px',
                      cursor: 'pointer',
                      textAlign: 'right',
                      fontFamily: 'inherit',
                      width: '100%',
                      height: 'auto'
                    }}
                  >
                    <span>{pm.title}</span>
                    {isSelected && <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>✓</span>}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* پاپ‌آپ مشتریان در مسیر */}
      {showRouteCustomersModal && (
        <div className="modal-overlay" onClick={() => setShowRouteCustomersModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Icons.MapPin />
                <span>لیست مشتریان مسیر امروز</span>
              </h3>
              <button 
                type="button" 
                onClick={() => setShowRouteCustomersModal(false)}
                className="modal-close-btn"
              >
                ✕
              </button>
            </div>

            <div className="modern-input-wrapper">
              <span className="modern-input-icon"><Icons.Search width="14" height="14" /></span>
              <input 
                type="text" 
                className="modern-input-field" 
                placeholder="جستجو در مشتریان مسیر..."
                value={routeCustomerSearch}
                onChange={(e) => setRouteCustomerSearch(e.target.value)}
              />
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', minHeight: '200px' }}>
              {filteredRouteCustomers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>
                  مشتری در مسیر یافت نشد.
                </div>
              ) : (
                filteredRouteCustomers.map(c => (
                  <button
                    key={c.codeTafzil}
                    type="button"
                    onClick={() => {
                      setSelectedCustomer(c);
                      setShowRouteCustomersModal(false);
                    }}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-primary)',
                      color: 'var(--text-primary)',
                      cursor: 'pointer',
                      textAlign: 'right',
                      fontFamily: 'inherit',
                      width: '100%',
                      height: 'auto',
                      gap: '4px'
                    }}
                  >
                    <span style={{ fontWeight: '750', fontSize: '13px' }}>{c.title}</span>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>کد: {c.codeTafzil} | آدرس: {c.address || 'بدون آدرس'}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* پاپ‌آپ جستجوی کل مشتریان */}
      {showAllCustomersModal && (
        <div className="modal-overlay" onClick={() => setShowAllCustomersModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Icons.Search />
                <span>جستجو در کل بانک مشتریان</span>
              </h3>
              <button 
                type="button" 
                onClick={() => setShowAllCustomersModal(false)}
                className="modal-close-btn"
              >
                ✕
              </button>
            </div>

            <div className="modern-input-wrapper">
              <span className="modern-input-icon"><Icons.Search width="14" height="14" /></span>
              <input 
                type="text" 
                className="modern-input-field" 
                placeholder="نام یا کد مشتری را جستجو کنید..."
                value={allCustomerSearch}
                onChange={(e) => {
                  setAllCustomerSearch(e.target.value);
                  setVisibleCustomersCount(50);
                }}
              />
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', minHeight: '200px' }}>
              {filteredAllCustomers.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)', fontSize: '12px' }}>
                  مشتری یافت نشد.
                </div>
              ) : (
                <>
                  {filteredAllCustomers.slice(0, visibleCustomersCount).map(c => (
                    <button
                      key={c.codeTafzil}
                      type="button"
                      onClick={() => {
                        setSelectedCustomer(c);
                        setShowAllCustomersModal(false);
                      }}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: '1px solid var(--border-color)',
                        backgroundColor: 'var(--bg-primary)',
                        color: 'var(--text-primary)',
                        cursor: 'pointer',
                        textAlign: 'right',
                        fontFamily: 'inherit',
                        width: '100%',
                        height: 'auto',
                        gap: '4px'
                      }}
                    >
                      <span style={{ fontWeight: '750', fontSize: '13px' }}>{c.title}</span>
                      <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>کد: {c.codeTafzil} | آدرس: {c.address || 'بدون آدرس'}</span>
                    </button>
                  ))}
                  {filteredAllCustomers.length > visibleCustomersCount && (
                    <button
                      type="button"
                      onClick={() => setVisibleCustomersCount(prev => prev + 50)}
                      className="btn placement-btn-outline"
                      style={{ padding: '8px', fontSize: '11.5px', fontWeight: '700', width: '100%' }}
                    >
                      🔄 نمایش ۵۰ مشتری بیشتر (کل نتایج: {filteredAllCustomers.length})
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* پاپ‌آپ ثبت مشتری جدید */}
      {showNewCustomerModal && (
        <div className="modal-overlay" onClick={() => setShowNewCustomerModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Icons.UserPlus />
                <span>ثبت مشتری جدید (آفلاین)</span>
              </h3>
              <button 
                type="button" 
                onClick={() => setShowNewCustomerModal(false)}
                className="modal-close-btn"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveNewCustomer} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>نام حساب مشتری / عنوان تفصیلی *</label>
                <input 
                  type="text" 
                  className="modern-input-field" 
                  value={newCustTitle} 
                  onChange={(e) => setNewCustTitle(e.target.value)} 
                  required 
                  placeholder="مثال: فروشگاه برادران حسینی"
                />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>نام صاحب فروشگاه</label>
                <input 
                  type="text" 
                  className="modern-input-field" 
                  value={newCustStoreName} 
                  onChange={(e) => setNewCustStoreName(e.target.value)} 
                  placeholder="نام و نام خانوادگی صاحب مغازه..."
                />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>گروه مشتری *</label>
                <select 
                  className="modern-input-field" 
                  value={newCustGroupCode} 
                  onChange={(e) => setNewCustGroupCode(e.target.value)} 
                  required
                  style={{ padding: '8px 12px' }}
                >
                  <option value="">-- انتخاب گروه مشتری --</option>
                  {customerGroups?.map(g => (
                    <option key={g.code} value={g.code}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label" style={{ fontWeight: '700' }}>تلفن ثابت</label>
                  <input 
                    type="text" 
                    className="modern-input-field" 
                    value={newCustTel} 
                    onChange={(e) => setNewCustTel(e.target.value)} 
                    placeholder="۰۲۱xxxxxxxx"
                  />
                </div>
                <div className="input-group" style={{ flex: 1 }}>
                  <label className="input-label" style={{ fontWeight: '700' }}>شماره موبایل</label>
                  <input 
                    type="text" 
                    className="modern-input-field" 
                    value={newCustMobile} 
                    onChange={(e) => setNewCustMobile(e.target.value)} 
                    placeholder="۰۹xxxxxxxxx"
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>کد ملی</label>
                <input 
                  type="text" 
                  className="modern-input-field" 
                  value={newCustCodeMelli} 
                  onChange={(e) => setNewCustCodeMelli(e.target.value)} 
                  placeholder="کد ملی ده رقمی..."
                />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>آدرس کامل</label>
                <textarea 
                  className="modern-textarea-field" 
                  value={newCustAddress} 
                  onChange={(e) => setNewCustAddress(e.target.value)} 
                  rows="2"
                  placeholder="تهران، خیابان..."
                />
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>موقعیت جغرافیایی (GPS)</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    readOnly 
                    placeholder="عرض (Lat)" 
                    className="modern-input-field" 
                    value={newCustLat} 
                    style={{ flex: 1, textAlign: 'center', fontSize: '11px', backgroundColor: 'var(--bg-primary)', padding: '6px' }}
                  />
                  <input 
                    type="text" 
                    readOnly 
                    placeholder="طول (Lon)" 
                    className="modern-input-field" 
                    value={newCustLon} 
                    style={{ flex: 1, textAlign: 'center', fontSize: '11px', backgroundColor: 'var(--bg-primary)', padding: '6px' }}
                  />
                  <button 
                    type="button" 
                    onClick={handleGetNewCustomerLocation}
                    disabled={newCustGpsLoading}
                    className="btn placement-btn-outline"
                    style={{ padding: '6px 10px', fontSize: '11px', flexShrink: 0, height: '36px', display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
                    📍 {newCustGpsLoading ? 'ثبت...' : 'دریافت GPS'}
                  </button>
                </div>
              </div>

              <div className="input-group">
                <label className="input-label">توضیحات</label>
                <textarea 
                  className="modern-textarea-field" 
                  value={newCustNotes} 
                  onChange={(e) => setNewCustNotes(e.target.value)} 
                  rows="2"
                  placeholder="سایر توضیحات..."
                />
              </div>

              <button 
                type="submit" 
                className="btn placement-btn-primary"
                style={{ padding: '11px', fontSize: '13.5px', fontWeight: 'bold', marginTop: '8px' }}
              >
                💾 ثبت و انتخاب مشتری جدید
              </button>
            </form>
          </div>
        </div>
      )}

      {/* پاپ‌آپ مشاهده صورت‌حساب مالی */}
      {showStatementModal && (
        <div className="modal-overlay" onClick={() => setShowStatementModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">
                <Icons.FileText />
                <span>صورت‌حساب مالی {selectedCustomer?.title}</span>
              </h3>
              <button 
                type="button" 
                onClick={() => setShowStatementModal(false)}
                className="modal-close-btn"
              >
                ✕
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px', minHeight: '200px' }}>
              {statementLoading ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                  🔄 در حال دریافت صورت‌حساب از سرور...
                </div>
              ) : statementError ? (
                <div style={{ textAlign: 'center', padding: '20px', color: 'var(--danger)', fontSize: '12px' }}>
                  ⚠️ {statementError}
                </div>
              ) : statementData.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', fontSize: '12px' }}>
                  هیچ سندی برای این مشتری ثبت نشده است.
                </div>
              ) : (
                statementData.map((item, idx) => {
                  const isDebit = item.mab >= 0;
                  return (
                    <div 
                      key={idx} 
                      style={{ 
                        padding: '10px',
                        backgroundColor: 'var(--bg-primary)',
                        borderRadius: '10px',
                        borderRight: `4px solid ${isDebit ? 'var(--primary)' : 'var(--danger)'}`,
                        border: '1px solid var(--border-color)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '6px'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', fontWeight: '750', color: 'var(--text-primary)' }}>
                        <span>{item.sharh || 'بدون شرح'}</span>
                        <span style={{ color: isDebit ? 'var(--primary)' : 'var(--danger)' }}>
                          {isDebit ? 'بدهکار' : 'بستانکار'}
                        </span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: 'var(--text-secondary)' }}>
                        <span>تاریخ: {toPersianDigits(item.dateSanad)}</span>
                        <span>شماره سند: {toPersianDigits(item.shomareSanad)}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px dashed var(--border-color)', paddingTop: '6px', marginTop: '4px' }}>
                        <span style={{ fontSize: '10.5px', color: 'var(--text-muted)' }}>مبلغ:</span>
                        <strong style={{ fontSize: '12.5px', color: isDebit ? 'var(--primary)' : 'var(--danger)' }}>
                          {toPersianDigits(Math.abs(item.mab).toLocaleString())} ریال
                        </strong>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {!statementLoading && !statementError && statementData.length > 0 && (
              <div style={{
                backgroundColor: 'var(--bg-primary)',
                padding: '12px 14px',
                borderRadius: '12px',
                border: '1.5px solid var(--border-color)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontWeight: 'bold',
                fontSize: '13.5px'
              }}>
                <span>مانده کل حساب:</span>
                <span style={{
                  color: statementData.reduce((s, i) => s + (i.mab || 0), 0) >= 0 ? 'var(--primary)' : 'var(--danger)'
                }}>
                  {toPersianDigits(Math.abs(statementData.reduce((s, i) => s + (i.mab || 0), 0)).toLocaleString())} ریال ({statementData.reduce((s, i) => s + (i.mab || 0), 0) >= 0 ? 'بدهکار' : 'بستانکار'})
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* پاپ‌آپ علت عدم سفارش */}
      {showNotOrderingModal && (
        <div className="modal-overlay" onClick={() => setShowNotOrderingModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title" style={{ color: 'var(--danger)' }}>
                <Icons.Info />
                <span>ثبت علت عدم سفارش</span>
              </h3>
              <button 
                type="button" 
                onClick={() => setShowNotOrderingModal(false)}
                className="modal-close-btn"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitNotOrdering} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>علت عدم سفارش *</label>
                <select 
                  className="modern-input-field" 
                  value={selectedNotOrderingReason} 
                  onChange={(e) => setSelectedNotOrderingReason(e.target.value)} 
                  required
                  style={{ padding: '8px 12px' }}
                >
                  <option value="">-- انتخاب علت --</option>
                  {notOrderingReasons?.map(r => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </div>

              <div className="input-group">
                <label className="input-label" style={{ fontWeight: '700' }}>توضیحات تکمیلی</label>
                <textarea
                  className="modern-textarea-field"
                  value={notOrderingNotes}
                  onChange={(e) => setNotOrderingNotes(e.target.value)}
                  rows="3"
                  placeholder="توضیحات بیشتر را بنویسید..."
                />
              </div>

              <button 
                type="submit" 
                disabled={notOrderingSubmitLoading}
                className="btn placement-btn-primary"
                style={{ padding: '11px', fontSize: '13.5px', fontWeight: 'bold', width: '100%', marginTop: '6px', background: 'linear-gradient(135deg, var(--danger), var(--danger-hover))', boxShadow: 'none' }}
              >
                {notOrderingSubmitLoading ? '🔄 در حال ثبت علت...' : '🚫 ثبت عدم سفارش و خروج'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderPlacement;
