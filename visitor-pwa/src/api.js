import axios from 'axios';
import { getSetting } from './db';

// دریافت آدرس سرور پایه به صورت داینامیک
export const getBaseUrl = async () => {
  const url = await getSetting('urlServer', '');
  return url;
};

// تعریف نمونه اصلی آکسیوس
const apiClient = axios.create();

// اضافه کردن اینترسپتور برای تنظیم داینامیک آدرس سرور در هر درخواست
apiClient.interceptors.request.use(async (config) => {
  const baseUrl = await getBaseUrl();
  config.baseURL = baseUrl;
  return config;
}, (error) => {
  return Promise.reject(error);
});

export const api = {
  // ورود آنلاین کاربر ویزیتور
  loginOnline: async (userCode, pass) => {
    const response = await apiClient.get(`User/getUser?user=${userCode}&pass=${pass}`);
    return response.data;
  },

  // دریافت لیست همه ویزیتورها برای لاگین آفلاین بعدی
  getVisitors: async () => {
    const response = await apiClient.get('User/getUserVisitor');
    return response.data;
  },

  // دریافت لیست انبارها
  getStores: async (dbName) => {
    const response = await apiClient.get(`Product/getStores?dbName=${dbName}`);
    return response.data;
  },

  // دریافت موجودی کالاها به تفکیک انبار
  getMojodiKala: async (dbName, codeStore) => {
    const response = await apiClient.get(`Product/getMojodiKala?dbName=${dbName}&codeStore=${codeStore}`);
    return response.data;
  },

  // دریافت لیست کالاها با قیمت بر اساس طبقه مشتری
  getProducts: async (dbName, codeGroup = 0) => {
    const response = await apiClient.get(`Product/getProductListWithFi?dbName=${dbName}&codeGroup=${codeGroup}`);
    return response.data;
  },

  // دریافت لیست گروه‌های کالایی
  getCategories: async (dbName) => {
    const response = await apiClient.get(`Category/getAll?dbName=${dbName}`);
    return response.data;
  },

  // دریافت روش‌های تسویه حساب
  getPaymentMethods: async (dbName) => {
    const response = await apiClient.get(`Order/getNahveTasvie?dbName=${dbName}`);
    return response.data;
  },

  // دریافت لیست مشتریان اختصاص یافته به ویزیتور
  getCustomers: async (dbName, userCode) => {
    const response = await apiClient.get(`Invoice/getCustomers?dbName=${dbName}&userCode=${userCode}`);
    return response.data;
  },

  // دریافت گروه‌های مشتریان
  getCustomerGroups: async (dbName) => {
    const response = await apiClient.get(`Invoice/getCustomersGroup?dbName=${dbName}`);
    return response.data;
  },

  // دریافت مشتریان مسیر ویزیت امروز
  getRoutes: async (dbName, userCode, date) => {
    const response = await apiClient.get(`Invoice/getCustomersTour?dbName=${dbName}&userCode=${userCode}&date=${date}`);
    return response.data;
  },

  // ارسال سربرگ سفارش به سرور و دریافت شماره سرور
  postOrderHeader: async (dbName, orderHeader) => {
    const response = await apiClient.post(`Order/addOrderHead?dbName=${dbName}`, orderHeader);
    return response.data; // شماره ثبت شده در سرور را برمی‌گرداند
  },

  // ارسال اقلام سفارش به سرور
  postOrderDetails: async (dbName, items) => {
    const response = await apiClient.post(`Order/addOrderDet?dbName=${dbName}`, items);
    return response.data;
  },

  // ارسال مشتری جدید ثبت شده توسط ویزیتور در تبلت به سرور
  postNewCustomer: async (dbName, customer) => {
    const response = await apiClient.post(`Order/insertNewCustomer?dbName=${dbName}`, [customer]);
    return response.data;
  },

  // ثبت عدم سفارش با علت و مختصات
  postNotOrdering: async (dbName, { customerCode, customerName, reason, lat, lon, karbar }) => {
    const response = await apiClient.post(
      `Order/addNotOrdering?dbName=${dbName}&customerCode=${customerCode}&customerName=${customerName}&reason=${encodeURIComponent(reason)}&lat=${lat}&lon=${lon}&karbar=${karbar}`
    );
    return response.data;
  },

  // دریافت علل عدم سفارش از سرور
  getReasonsNotOrdering: async (dbName) => {
    const response = await apiClient.get(`Order/getReasonsNotOrdering?dbName=${dbName}`);
    return response.data;
  },

  // دریافت آخرین وضعیت سفارش‌های ارسال شده (تایید، رد و...)
  getLastStateOfOrders: async (dbName, serverOrderNumbers) => {
    const response = await apiClient.post(`Order/getLastStateOfOrdersByNum?dbName=${dbName}`, serverOrderNumbers);
    return response.data;
  },

  // بررسی مجدد قابلیت ارسال سفارش
  checkResendableOrder: async (dbName, { shomareServer, codeTafzil, codeVisitor }) => {
    const response = await apiClient.get(
      `Order/getResendableOrder?dbName=${dbName}&Num_a=${shomareServer}&code_tafzili=${codeTafzil}&code_bazaryab=${codeVisitor}`
    );
    return response.data;
  },

  // دریافت لیست منوهای تنظیم شده از سرور
  getMenus: async (dbName, userCode) => {
    const response = await apiClient.get(`setting/getMenus?dbName=${dbName}&user=${userCode}`);
    return response.data;
  },

  // دریافت گزارش کارتکس کالا
  getKartex: async (dbName, codeProduct, codeStore) => {
    const response = await apiClient.get(`Product/getKartex?dbName=${dbName}&codeProduct=${codeProduct}&codeStore=${codeStore}`);
    return response.data;
  },

  // دریافت گزارش مانده حساب مشتریان
  getMandeHesab: async (dbName, userCode) => {
    const response = await apiClient.get(`Invoice/getMandeHesab?dbName=${dbName}&userCode=${userCode}`);
    return response.data;
  },

  // دریافت صورت حساب مشتری
  getInvoice: async (dbName, codeTafzil) => {
    const response = await apiClient.get(`Invoice/getInvoice?dbname=${dbName}&CodeTafzili=${codeTafzil}`);
    return response.data;
  },

  // دریافت اقلام فاکتور فروش (بدنه فاکتور)
  getFactorBody: async (dbName, num, codeType = 16) => {
    const response = await apiClient.get(`Factor/getFactorBody?dbname=${dbName}&num=${num}&codeType=${codeType}`);
    return response.data;
  },

  // دریافت لیست فاکتورهای مشتری (سربرگ فاکتورها)
  getFactors: async (dbName, userCode, fromDate = '', toDate = '') => {
    const response = await apiClient.get(`Factor/getFactors?dbname=${dbName}&userCode=${userCode}&fromDate=${fromDate}&toDate=${toDate}`);
    return response.data;
  },

  // دریافت سرجمع فروش بازاریاب (گزارش فروش بازاریاب)
  getBazaryabSarjam: async (dbName, fromDate, toDate, karbar) => {
    const response = await apiClient.get(`Bazaryab/getBazaryabSarjam?dbname=${dbName}&fromDate=${fromDate}&toDate=${toDate}&karbar=${karbar}`);
    return response.data;
  },

  // دریافت لیست چک‌های بنفش تایید نشده
  getCheckBanafshNotRegistred: async (dbName, codeKarbar) => {
    const response = await apiClient.get(`Report/getCheckBanafshNotRegistred?dbname=${dbName}&codeKarbar=${codeKarbar}`);
    return response.data;
  },

  // دریافت لیست برگشت از فروش (سربرگ فاکتورهای برگشتی)
  getBarFroosh: async (dbName, userCode, fromDate = '', toDate = '') => {
    const response = await apiClient.get(`Factor/getBarFroosh?dbname=${dbName}&userCode=${userCode}&fromDate=${fromDate}&toDate=${toDate}`);
    return response.data;
  },

  // دریافت اقلام برگشت از فروش (بدنه فاکتور برگشتی)
  getBarFrooshBody: async (dbName, num, codeType = 4) => {
    const response = await apiClient.get(`Factor/getBarFrooshBody?dbname=${dbName}&num=${num}&codeType=${codeType}`);
    return response.data;
  },

  // دریافت گزارش سفارشات ثبت شده روی سرور
  getReportOrder: async (dbName, fromDate, toDate, karbar) => {
    const response = await apiClient.get(`Order/getReportOrder?dbName=${dbName}&fromDate=${fromDate}&toDate=${toDate}&karbar=${karbar}`);
    return response.data;
  },

  // دریافت لیست ویزیتورها برای گزارشات سفارشات
  getListVisitor: async (dbName, karbar) => {
    const response = await apiClient.get(`Order/getListVisitor?dbName=${dbName}&karbar=${karbar}`);
    return response.data;
  },

  // دریافت گزارش عملکرد بازاریاب‌ها از سرور
  getVisitorPerformance: async (dbName, fromDate, toDate, karbar) => {
    const response = await apiClient.get(`Bazaryab/getVisitorPerformance?dbName=${dbName}&fromDate=${fromDate}&toDate=${toDate}&karbar=${karbar}`);
    return response.data;
  },

  // دریافت سفارشات رسیده برای تایید سرپرست
  getOrderResiveds: async (dbName, userCode) => {
    const response = await apiClient.get(`Bazaryab/getOrderResiveds?dbName=${dbName}&userCode=${userCode}`);
    return response.data;
  },

  // تایید یا عدم تایید سفارش توسط سرپرست
  confirmOrder: async (dbName, userCode, num_a, taeed, date_taeed, sharh = '') => {
    const response = await apiClient.get(`Factor/confirmOrder?dbName=${dbName}&userCode=${userCode}&num_a=${num_a}&sharh=${encodeURIComponent(sharh)}&taeed=${taeed}&date_taeed=${date_taeed}`);
    return response.data;
  },

  // ویرایش توضیحات سفارش
  edidDescriptionOrder: async (dbName, userCode, num_a, sharh) => {
    const response = await apiClient.get(`Factor/edidDescriptionOrder?dbName=${dbName}&userCode=${userCode}&num_a=${num_a}&sharh=${encodeURIComponent(sharh)}`);
    return response.data;
  },

  // دریافت مانده و وضعیت یک مشتری خاص
  getMandeHesaOneCustomer: async (dbName, codeTafzili) => {
    const response = await apiClient.get(`Invoice/getMandeHesaOneCustomer?dbName=${dbName}&codeTafzili=${codeTafzili}`);
    return response.data;
  },

  // دریافت سفارشات رسیده برای تایید مدیر فروش
  getOrderSarparast: async (dbName, userCode) => {
    const response = await apiClient.get(`Bazaryab/getOrderSarparast?dbName=${dbName}&userCode=${userCode}`);
    return response.data;
  },

  // تایید یا عدم تایید سفارش توسط مدیر فروش
  confirmOrderSarparast: async (dbName, userCode, num_a, taeedSarparast, date_taeed, taeedModirFroosh, sharh = '') => {
    const response = await apiClient.get(`Factor/ConfirmOrderSarparast?dbName=${dbName}&userCode=${userCode}&num_a=${num_a}&sharh=${encodeURIComponent(sharh)}&taeed=${taeedSarparast}&date_taeed=${date_taeed}&taeedModirFroosh=${taeedModirFroosh}`);
    return response.data;
  },

  // دریافت اعلامیه چک برگشتی
  getElamieCheckBargashti: async (dbName, codeKarbar) => {
    const response = await apiClient.get(`Report/getElamieCheckBargashti?dbName=${dbName}&codeKarbar=${codeKarbar}`);
    return response.data;
  },

  // دریافت لیست دفاتر قیمت
  getDafater: async (dbName) => {
    const response = await apiClient.get(`Setting/getDafater?dbName=${dbName}`);
    return response.data;
  },

  // دریافت لیست قیمت کالاهای یک دفترچه قیمت
  getListGheymat: async (dbName, id) => {
    const response = await apiClient.get(`Product/getListGheymat?dbName=${dbName}&Id=${id}`);
    return response.data;
  },

  // دریافت مسیرهای ویزیتور و آمار مربوطه
  getVisitorRoute: async (dbName, codeKarbar, date, sw = '2') => {
    const response = await apiClient.get(`Report/getVisitorRoute?dbName=${dbName}&codeKarbar=${codeKarbar}&date=${date}&sw=${sw}`);
    return response.data;
  },

  // دریافت لیست مشتریان بازدیدشده (با کد حساب و عنوان) برای نقشه مسیر
  getVisitorRouteVisits: async (dbName, codeKarbar, date) => {
    const response = await apiClient.get(`Report/getVisitorRouteVisits?dbName=${dbName}&codeKarbar=${codeKarbar}&date=${date}`);
    return response.data;
  }
};
