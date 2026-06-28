import { Alert, FlatList, StyleSheet, Text, View } from "react-native";
import React, { useEffect, useState } from "react";
import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";
import axios from "axios";
import moment from "moment-jalaali";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useurlContext } from "./config/context/UrlContext";
import { useUserContext } from "./config/context/UserContext";
import { getTableServerIp } from "./config/database/ServerIp";
import Urls from "./config/Urls";

const LOCATION_TASK_NAME = "background-location-task_test";
let testData = [];
TaskManager.defineTask(LOCATION_TASK_NAME, async ({ data, error }) => {
  if (error) {
    Alert.alert(error);
    console.error(error);
    return;
  }
  if (data) {
    const { locations } = data;
    let karbar = "";
    //   console.log(locations);
    // Process the received locations
    console.log("uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu");
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");

      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        console.log(
          "uuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuuu",
          object.code
        );
        karbar = object.code;
      }
    } catch (error) {}
    console.log("kkkkkkkkkkkkkkkkkkkkkkkkkkkk", karbar);
    locations.forEach((location) => {
      const newtestData = {
        lat: location.coords.latitude.toString(),
        lon: location.coords.longitude.toString(),
        dateTime: convertTimestampToLocaleDateTime(location.timestamp),
        recordType: "Test",
        persianDate: moment().locale("fa").format("jYYYY/jMM/jDD"),
        codeKarbar: karbar.toString(),
      };
      console.log(
        "background",
        convertTimestampToLocaleDateTime(location.timestamp)
      );
      //testData.push(newtestData);
      //Alert.alert("step2");
      //console.log("testData:", testData);
      if (karbar.toString() !== "") sendDataToServer(newtestData);
      //------------------------------------------------------------------------------------
    });
  }
});
function convertTimestampToLocaleDateTime(timestamp) {
  // ایجاد یک شی Date با استفاده از timestamp
  const date = new Date(timestamp);
  // با استفاده از توابع Date، ایجاد فرمت زمانی محلی
  const localeDateTime =
    date.getHours() + ":" + date.getMinutes() + ":" + date.getSeconds();
  return localeDateTime;
}

const insertPointHandle = async (serverUrl1, db, testDatatemp) => {
  try {
    console.log("name page: TestLocationTrackingTemp");
    console.log(serverUrl1 + `Location/insertLocation?dbName=${db}`);
    if (
      !testDatatemp ||
      !testDatatemp.lat ||
      !testDatatemp.lon ||
      !testDatatemp.dateTime ||
      !testDatatemp.codeKarbar
    ) {
      console.log("⚠️ داده ناقص است، ارسال به سرور انجام نشد.");
      return; // یعنی اینسرت انجام نشه
    }
    console.log("hi mojtaba testDatatemp is :", testDatatemp);
    await axios
      .post(serverUrl1 + `Location/insertLocation?dbName=${db}`, testDatatemp)
      .then((res) => {
        console.log(
          "//////////----------------------------------==========================*************************************"
        );
        // console.log("ressssss", res);
      })
      .catch((error) => {
        console.log("err insertPointHandle 14040713", error);
        // Alert.alert("عدم ارتباط با سرور");
        console.log("serverUrl1:::::::::", serverUrl1);
        // Alert.alert(error);
      });
  } catch (error) {
    //Alert.alert(error);
    console.log("err insertPointHandle 14040713 catch final", error);
  }
};
const sendDataToServer = async (testDatatemp) => {
  let serverUrl1 = "";
  const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
  if (jsonValue !== null) {
    const object = JSON.parse(jsonValue);
    let db = object.dbName;
    console.log("DBBBBBBBBBB:", db);
    getTableServerIp((items) => {
      console.log("step1");
      if (items.length > 0) {
        let s1 = items[0].S1;
        let s2 = items[0].S2;
        let s3 = items[0].S3;
        let s4 = items[0].S4;

        serverUrl1 = Urls.urlServer;
        // "http://" + s1 + "." + s2 + "." + s3 + "." + s4 + ":5013/api/";
        console.log("serverUrl1 in TestLocationTrackingTemp", serverUrl1);
        if (serverUrl1.length <= 0) {
          Alert.alert("لطفا تنظیمات ارتباط با سرور رو انجام دهید");
        } else {
          console.log("serverUrl1 in TestLocationTrackingTemp", serverUrl1);
        }

        console.log("testDatatemp", testDatatemp);
        console.log(serverUrl1 + `Location/insertLocation?dbName=${db}`);
        insertPointHandle(serverUrl1, db, testDatatemp);
      }
    });
  }
};
// Start the background task
async function startLocationTask() {
  try {
    const { status: foregroundStatus } =
      await Location.requestForegroundPermissionsAsync();
    if (foregroundStatus === "granted") {
      const { status: backgroundStatus } =
        await Location.requestBackgroundPermissionsAsync();
      if (backgroundStatus === "granted") {
        await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
          accuracy: Location.Accuracy.BestForNavigation,
          timeInterval: 20000, // Update location every 20 seconds
          distanceInterval: 5,
          activityType: Location.ActivityType.Fitness,
          showsBackgroundLocationIndicator: true,
        });
        console.log("Location task started");
        // Alert.alert("Location task started");
      }
    }
  } catch (error) {
    console.error("Failed to start location task", error);
    Alert.alert(error);
  }
}

const TestLocationTrackingTemp = () => {
  const { user } = useUserContext();
  useEffect(() => {
    startLocationTask();
    return () => {
      Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
      Alert.alert("Location task stopped");
      console.log("Location task stopped");
    };
  }, []);
  return <View></View>;
};

export default TestLocationTrackingTemp;

const styles = StyleSheet.create({});
