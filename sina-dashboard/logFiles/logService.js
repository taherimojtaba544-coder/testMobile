import * as FileSystem from "expo-file-system";

const logFilePath = FileSystem.documentDirectory + "error.log";

// ذخیره خطا بدون overwrite
export async function writeLog(message) {
  const time = new Date().toISOString();
  const logMessage = `[${time}] ${message}\n`;

  try {
    // ابتدا محتوای فعلی فایل را بخوان
    let currentContent = "";
    const fileInfo = await FileSystem.getInfoAsync(logFilePath);
    if (fileInfo.exists) {
      currentContent = await FileSystem.readAsStringAsync(logFilePath);
    }

    // اضافه کردن لاگ جدید به انتهای محتوای فعلی
    const newContent = currentContent + logMessage;

    await FileSystem.writeAsStringAsync(logFilePath, newContent, {
      encoding: FileSystem.EncodingType.UTF8,
    });
  } catch (err) {
    console.log("خطا در نوشتن لاگ:", err.message);
  }
}

// خواندن تمام لاگ‌ها
export async function readLogs() {
  try {
    const fileInfo = await FileSystem.getInfoAsync(logFilePath);
    if (!fileInfo.exists) return "هیچ لاگی موجود نیست.";
    const content = await FileSystem.readAsStringAsync(logFilePath);
    return content || "فایل لاگ خالی است.";
  } catch (err) {
    return "خطا در خواندن لاگ: " + err.message;
  }
}

// پاک کردن لاگ‌ها
export async function clearLogs() {
  try {
    await FileSystem.writeAsStringAsync(logFilePath, "", {
      encoding: FileSystem.EncodingType.UTF8,
    });
  } catch (err) {
    console.log("خطا در پاک کردن لاگ:", err.message);
  }
}
