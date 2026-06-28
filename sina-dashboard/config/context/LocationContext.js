import React, { createContext, useContext, useEffect, useState } from "react";
import * as Location from "expo-location";

import Urls, { getServerUrl } from "../Urls";
import moment from "moment-jalaali";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { getTableServerIp } from "../database/ServerIp";
import { useUserContext } from "./UserContext";

const LocationContext = createContext();

export const useLocation = () => {
  return useContext(LocationContext);
};

export const LocationProvider = ({ children }) => {
  const { user } = useUserContext();
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [locationData, setLocationData] = useState({
    lat: "",
    lon: "",
    dateTime: "",
    recordType: "",
    persianDate: "",
    codeKarbar: "",
  });
  const saveLoaction = async (serverUrl, loc) => {
    console.log("in locloclocloclocContext : ", loc);

    console.log("in serverUrlserverUrlserverUrl : ", serverUrl);
    console.log("item location:::::", locationData);
    try {
      console.log("run save loaction function", serverUrl);
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      console.log(jsonValue);
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log("---------------------------------->,", db);
        console.log("---------------------------------->,", db);

        const testData = {
          lat: loc.coords.latitude.toString(),
          lon: loc.coords.longitude.toString(),
          dateTime: new Date(loc.timestamp).toLocaleString(),
          recordType: "context",
          persianDate: moment().locale("fa").format("jYYYY/jMM/jDD"),
          //codeKarbar: user.toString(),   // کد کاربر از کانتکست میگیریم
          codeKarbar: object.code.toString(), //کد کاربر را از اسینک استوریج میگیریم
        };
        console.log("in testDatatestDatatestDatatestData : ", testData);
        console.log("---------------------------------->,", testData);
        console.log(
          "web service urllllllllll:",
          serverUrl + `Location/insertLocation?dbName=${db}`,
          testData
        );
        console.log(
          "----------------------------------==========================*************************************"
        );
        console.log(
          serverUrl + `Location/insertLocation?dbName=${db}`,
          testData
        );
        await axios
          .post(serverUrl + `Location/insertLocation?dbName=${db}`, testData)
          .then((res) => {
            console.log(
              "//////////----------------------------------==========================*************************************"
            );
            console.log("ressssss", res);
          })
          .catch((error) => {
            console.log("err Location", error);
          });
      }
    } catch (error) {
      console.log("Error in Location Context:", error);
    } finally {
    }
  };
  useEffect(() => {
    // تنظیمات موردنیاز برای دسترسی به موقعیت مکانی
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }

      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 10000, // هر 10 ثانیه یکبار
          distanceInterval: 10, // اگر مسافت جابجایی 10 متر باشد
        },
        (location) => {
          setLocation(location);
          console.log(
            "Start get Url:=========================================================================>"
          );

          getTableServerIp((items) => {
            if (items.length > 0) {
              let s1 = items[0].S1;
              let s2 = items[0].S2;
              let s3 = items[0].S3;
              let s4 = items[0].S4;
              let serverUrl = "http://" + s1 + "." + s2 + "." + s3 + "." + s4 + ":5013/api/";
              console.log("qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq", serverUrl);
              saveLoaction(serverUrl, location);
            } else {
              let serverUrl = Urls.urlServer;
              if (serverUrl && serverUrl.length > 0) {
                saveLoaction(serverUrl, location);
              }
            }
          });

          //const serverUrl = getServerUrl();

          //saveLoaction(serverUrl, location);
        }
      );
    })();
  }, []);

  return (
    <LocationContext.Provider value={{ location, errorMsg }}>
      {children}
    </LocationContext.Provider>
  );
};
