import { api } from './api';
import { db, setSetting } from './db';
import moment from 'moment-jalaali';

// سرویس همگام‌سازی آفلاین/آنلاین اطلاعات
export const syncService = {
  // ۱. دریافت اطلاعات پایه سیستم از سرور و ذخیره در دیتابیس محلی
  downloadBaseData: async (user, onProgress) => {
    const dbName = user.dbName;
    const userCode = user.code;
    const curDate = moment().format('jYYYY/jMM/jDD');
    
    const steps = [
      { name: 'groups', label: 'گروه مشتریان', fetch: () => api.getCustomerGroups(dbName), dbTable: db.customerGroups, map: (item) => ({ code: item.codeTabaghe, name: item.nameTabaghe }) },
      { name: 'customers', label: 'لیست مشتریان', fetch: () => api.getCustomers(dbName, userCode), dbTable: db.customers, map: (item) => ({ codeTafzil: item.codeTafzil.toString(), title: item.title, address: item.address, tel: item.tel, codeTabaghe: item.codeTabaghe, nameTabaghe: item.nameTabaghe, VisitorCode: userCode.toString() }) },
      { name: 'routes', label: 'مشتریان مسیر امروز', fetch: () => api.getRoutes(dbName, userCode, curDate), dbTable: db.routes, map: (item) => ({ codeTafzil: item.codeTafzil.toString(), title: item.title, address: item.address, tel: item.tel, codeTabaghe: item.codeTabaghe, nameTabaghe: item.nameTabaghe }) },
      { name: 'products', label: 'کاتالوگ کالاها', fetch: () => api.getProducts(dbName), dbTable: db.products, map: (item) => ({ ...item, Id: item.Id !== undefined ? item.Id : item.id }) },
      { name: 'paymentMethods', label: 'روش‌های تسویه', fetch: () => api.getPaymentMethods(dbName), dbTable: db.paymentMethods, map: (item) => ({ code: item.codeNahveT, title: item.nameNahveT }) },
      { name: 'categories', label: 'گروه‌های کالایی', fetch: () => api.getCategories(dbName), dbTable: db.categories, map: (item) => ({ code: item.code_category, title: item.name_category }) },
    ];

    for (const step of steps) {
      try {
        if (onProgress) onProgress(step.name, 'loading', `در حال دریافت ${step.label}...`);
        
        const data = await step.fetch();
        
        // پاک کردن جدول محلی و بارگذاری مجدد اطلاعات جدید
        await step.dbTable.clear();
        const mappedData = data.map(step.map);
        await step.dbTable.bulkAdd(mappedData);
        
        if (onProgress) onProgress(step.name, 'success', `${step.label} با موفقیت همگام‌سازی شد.`);
      } catch (error) {
        console.error(`Error syncing ${step.name}:`, error);
        if (onProgress) onProgress(step.name, 'error', `خطا در دریافت ${step.label}: ${error.message}`);
        throw error;
      }
    }

    // انبارها را جداگانه به صورت Key-Value در تنظیمات ذخیره می‌کنیم
    try {
      if (onProgress) onProgress('stores', 'loading', 'در حال دریافت لیست انبارها...');
      const stores = await api.getStores(dbName);
      await setSetting('stores_list', stores);
      if (onProgress) onProgress('stores', 'success', 'لیست انبارها با موفقیت ذخیره شد.');
    } catch (error) {
      console.error('Error syncing stores:', error);
      if (onProgress) onProgress('stores', 'error', 'خطا در دریافت لیست انبارها');
    }
  },

  // ۲. ارسال سفارشات آفلاین ثبت شده به سرور
  uploadOfflineOrders: async (user, onProgress) => {
    const dbName = user.dbName;
    
    try {
      if (onProgress) onProgress('upload_orders', 'loading', 'در حال بررسی سفارشات آفلاین...');
      
      // پیدا کردن سفارشات ثبت شده محلی که هنوز به سرور ارسال نشده‌اند
      const localOrders = await db.orders.toArray();
      
      // فیلتر سفارشاتی که شماره سرور ندارند یا شماره سرورشان صفر است
      const offlineOrders = localOrders.filter(order => !order.ShomareInServer || order.ShomareInServer === 0);
      
      if (offlineOrders.length === 0) {
        if (onProgress) onProgress('upload_orders', 'success', 'هیچ سفارش آفلاینی برای ارسال وجود ندارد.');
        return;
      }

      // گروه‌بندی اقلام بر اساس شماره سفارش محلی (Shomare)
      const ordersByShomare = {};
      offlineOrders.forEach(item => {
        if (!ordersByShomare[item.Shomare]) {
          ordersByShomare[item.Shomare] = [];
        }
        ordersByShomare[item.Shomare].push(item);
      });

      const shomares = Object.keys(ordersByShomare);
      if (onProgress) onProgress('upload_orders', 'loading', `در حال ارسال ${shomares.length} سفارش آفلاین به سرور...`);

      for (const shomare of shomares) {
        const items = ordersByShomare[shomare];
        const firstItem = items[0];
        
        // ساخت شیء سربرگ سفارش
        const orderHeader = {
          Shomare: parseInt(shomare),
          DateInsert: firstItem.DateInsert,
          CodeTafzil: firstItem.CodeTafzil,
          TitleTafzil: firstItem.TitleTafzil,
          latOrder: firstItem.latOrder || '',
          lonOrder: firstItem.lonOrder || '',
          Sharh: firstItem.Sharh || '',
          Codekarbar: firstItem.Codekarbar,
          codeNahveT: firstItem.codeNahveT,
          nameNahveT: firstItem.nameNahveT,
          userPrice: firstItem.userPrice || 0,
          OrderingName: firstItem.OrderingName || firstItem.TitleTafzil || '',
          PriceTotal: items.reduce((sum, item) => sum + (parseFloat(item.priceTotal) || 0), 0)
        };

        // الف) ارسال هدر سفارش به سرور و دریافت شماره سرور
        const serverShomare = await api.postOrderHeader(dbName, orderHeader);
        
        if (serverShomare && serverShomare > 0) {
          // ب) به روز رسانی شماره سرور در اقلام و ارسال آن‌ها به سرور
          const itemsToPost = items.map(item => ({
            ...item,
            ShomareInServer: serverShomare
          }));
          
          await api.postOrderDetails(dbName, itemsToPost);
          
          // ج) به روز رسانی دیتابیس محلی (ثبت شماره سرور روی رکوردهای این سفارش)
          await db.orders
            .where('Shomare')
            .equals(parseInt(shomare))
            .modify({ ShomareInServer: serverShomare });
            
          // د) اگر مشتری محلی ایجاد شده بود، آن را هم بفرست
          await syncService.uploadNewCustomerIfNeeded(dbName, firstItem.CodeTafzil);
        }
      }

      if (onProgress) onProgress('upload_orders', 'success', 'تمامی سفارشات آفلاین با موفقیت به سرور ارسال شدند.');
    } catch (error) {
      console.error('Error uploading offline orders:', error);
      if (onProgress) onProgress('upload_orders', 'error', `خطا در ارسال سفارشات آفلاین: ${error.message}`);
      throw error;
    }
  },

  // ۳. بررسی و ارسال اطلاعات مشتری جدید اگر به صورت آفلاین ثبت شده باشد
  uploadNewCustomerIfNeeded: async (dbName, codeTafzil) => {
    try {
      const customer = await db.customers.get(codeTafzil.toString());
      if (customer && customer.isNewOnDevice) {
        // فیلدهای بومی مورد انتظار وب‌سرویس
        const customerToPost = {
          codeTafzil: customer.codeTafzil,
          title: customer.title,
          address: customer.address || '',
          tel: customer.tel || '',
          codeTabaghe: customer.codeTabaghe || 0,
          nameTabaghe: customer.nameTabaghe || '',
          mobile: customer.mobile || '',
          codeMelli: customer.codeMelli || '',
          OnvanFrooshgah: customer.OnvanFrooshgah || '',
          tozihat: customer.tozihat || '',
          Lat: customer.Lat || '',
          Lon: customer.Lon || '',
          VisitorCode: customer.VisitorCode || ''
        };
        await api.postNewCustomer(dbName, customerToPost);
        
        // برداشتن تگ آفلاین بودن مشتری پس از موفقیت
        await db.customers.update(codeTafzil.toString(), { isNewOnDevice: false });
      }
    } catch (error) {
      console.error(`Error uploading new customer ${codeTafzil}:`, error);
    }
  },

  // ۴. ارسال موارد "عدم سفارش" ثبت شده محلی به سرور
  uploadOfflineNotOrderings: async (user, onProgress) => {
    const dbName = user.dbName;
    
    try {
      if (onProgress) onProgress('upload_not_ordering', 'loading', 'در حال بررسی عدم سفارش‌های آفلاین...');
      
      const localNotOrderings = await db.notOrdering.toArray();
      const offlineItems = localNotOrderings.filter(item => !item.isSent);
      
      if (offlineItems.length === 0) {
        if (onProgress) onProgress('upload_not_ordering', 'success', 'موردی برای ارسال عدم سفارش یافت نشد.');
        return;
      }

      for (const item of offlineItems) {
        const res = await api.postNotOrdering(dbName, {
          customerCode: item.CodeTafzil,
          customerName: item.TitleTafzil,
          reason: item.ReasonName,
          lat: item.Lat,
          lon: item.Lon,
          karbar: user.code
        });
        
        if (res !== -1000) {
          // علامت‌گذاری به عنوان ارسال شده یا حذف از دیتابیس محلی
          await db.notOrdering.update(item.id, { isSent: true });
        }
      }

      if (onProgress) onProgress('upload_not_ordering', 'success', 'عدم سفارش‌های آفلاین با موفقیت ارسال شدند.');
    } catch (error) {
      console.error('Error uploading offline not orderings:', error);
      if (onProgress) onProgress('upload_not_ordering', 'error', `خطا در ارسال عدم سفارش‌ها: ${error.message}`);
    }
  }
};
