import { Alert } from "react-native";
import { setJSExceptionHandler } from "react-native-exception-handler";
import { writeLog } from "./logService";

setJSExceptionHandler((error, isFatal) => {
  const msg = `🔥 ${isFatal ? "Fatal" : "Non-fatal"} JS Error: ${
    error.message
  }\nStack: ${error.stack}`;
  console.log(msg);
  writeLog(msg);

  Alert.alert(
    "خطای برنامه",
    "مشکلی رخ داده است، لطفاً برنامه را مجدداً اجرا کنید."
  );
}, true);
