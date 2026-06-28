import axios from "axios";
import { writeLog } from "./logService";

// نمایش همه در console
axios.interceptors.request.use(
  (config) => {
    console.log(
      `[AXIOS] 📤 Request → ${config.method?.toUpperCase()} ${config.url}`,
      config.data || {}
    );
    return config;
  },
  (error) => {
    console.log(`[AXIOS] ❌ Request Error:`, error.message);
    writeLog(`[AXIOS] ❌ Request Error: ${error.message}`); // فقط خطاها در فایل
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => {
    console.log(
      `[AXIOS] ✅ Response ← ${response.config.method?.toUpperCase()} ${
        response.config.url
      } Status: ${response.status}`,
      response.data
    );
    return response; // موفقیت فقط در console
  },
  (error) => {
    let msg = "";
    if (error.response) {
      msg = `[AXIOS] ❌ Response Error ← ${error.config?.method?.toUpperCase()} ${
        error.config?.url
      } Status: ${error.response.status} Data: ${JSON.stringify(
        error.response.data
      )}`;
    } else if (error.request) {
      msg = `[AXIOS] ❌ Network Error: ${error.message}`;
    } else {
      msg = `[AXIOS] ❌ Request Setup Error: ${error.message}`;
    }

    console.log(msg); // نمایش در console
    writeLog(msg); // فقط خطاها در فایل ذخیره
    return Promise.reject(error);
  }
);

export default axios;
