import Dexie from 'dexie';

export const db = new Dexie('SinaVisitorDatabase');

// تعریف ساختار پایگاه داده محلی بر اساس Dexie
db.version(1).stores({
  customers: 'codeTafzil, title, VisitorCode, codeTabaghe',
  products: 'Id, productCode, productName, codeTabaghe, code_category',
  orders: '++id, productCode, CodeTafzil, Shomare, ShomareInServer',
  notOrdering: '++id, CodeTafzil, DateInsert',
  paymentMethods: 'code, title',
  categories: 'code, title',
  customerGroups: 'code, name',
  locations: '++id, DateInsert',
  settings: 'key' // تنظیمات سیستمی (IP سرور، اطلاعات کاربر، توکن و...)
});

// مهاجرت به ورژن ۲ برای اضافه کردن جدول مسیر ویزیت روز (routes)
db.version(2).stores({
  customers: 'codeTafzil, title, VisitorCode, codeTabaghe',
  products: 'Id, productCode, productName, codeTabaghe, code_category',
  orders: '++id, productCode, CodeTafzil, Shomare, ShomareInServer',
  notOrdering: '++id, CodeTafzil, DateInsert',
  paymentMethods: 'code, title',
  categories: 'code, title',
  customerGroups: 'code, name',
  locations: '++id, DateInsert',
  settings: 'key',
  routes: 'codeTafzil, title, codeTabaghe' // جدول مسیر ویزیت روز
});

// توابع کمکی برای ذخیره و واکشی از جدول تنظیمات به عنوان Key-Value Store
export const getSetting = async (key, defaultValue = null) => {
  try {
    const item = await db.settings.get(key);
    return item ? item.value : defaultValue;
  } catch (error) {
    console.error(`Error reading setting ${key}:`, error);
    return defaultValue;
  }
};

export const setSetting = async (key, value) => {
  try {
    await db.settings.put({ key, value });
  } catch (error) {
    console.error(`Error writing setting ${key}:`, error);
  }
};

export const deleteSetting = async (key) => {
  try {
    await db.settings.delete(key);
  } catch (error) {
    console.error(`Error deleting setting ${key}:`, error);
  }
};
