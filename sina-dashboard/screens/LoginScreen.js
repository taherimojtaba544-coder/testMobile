import {
  Alert,
  Button,
  Dimensions,
  I18nManager,
  Image,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useCallback, useEffect, useState } from "react";
import * as TaskManager from "expo-task-manager";
import * as Location from "expo-location";

import { AntDesign } from "@expo/vector-icons";
import { FontAwesome, FontAwesome5 } from "@expo/vector-icons";

import colors from "../config/colors";
import Urls, { getServerUrl } from "../config/Urls";
import axios from "axios";
import CustomAlert from "../config/CustomAlert";
import AsyncStorage from "@react-native-async-storage/async-storage";

import TestLocation from "./TestLocation";
import { useUserContext } from "../config/context/UserContext";
import { insertTableLocation } from "../config/database/locationTable";
import moment from "moment-jalaali";
import {
  createTableVisitors,
  deleteAllVisitor,
  dropTableVisitors,
  getTableVisitors,
  getVisitorAuth,
  insertTableVisitors,
} from "../config/database/VisitorTable";
import { useurlContext } from "../config/context/UrlContext";
import { getTableServerIp } from "../config/database/ServerIp";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import TestLocationTrackingTemp from "../TestLocationTrackingTemp";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { getAllOrderDet } from "../config/database/OrderTable";
import { TextInputMask } from "react-native-masked-text";

const LOCATION_TRACKING = "location-tracking";
const LoginScreen = ({ navigation }) => {
  const navigationLOg = useNavigation();
  I18nManager.forceRTL(false);
  I18nManager.allowRTL(false);
  const [testUrl, setTestUrl] = useState("");
  const [testUrl2, setTestUrl2] = useState("");

  const startLocationTracking = async () => {
    await Location.startLocationUpdatesAsync(LOCATION_TRACKING, {
      accuracy: Location.Accuracy.BestForNavigation,
      timeInterval: 10000,
      distanceInterval: 50,
      activityType: Location.ActivityType.AutomotiveNavigation,
      showsBackgroundLocationIndicator: true,
      foregroundService: {
        notificationTitle: "sina app",
        notificationBody: "",
        notificationColor: "#RRGGBB",
      },
    });
    const hasStarted = await Location.hasStartedLocationUpdatesAsync(
      LOCATION_TRACKING
    );
  };

  const { setUser } = useUserContext();
  const { urlServer, setUrlServer, urlProductImage, setUrlProductImage } =
    useurlContext();

  const [userCode, setUserCode] = useState("");

  const [pass, setPass] = useState("");

  const [dataItem, setData] = useState([
    {
      val: "0",
      code: "",
      userName: "",
      tabaghat: "",
      msg: "",
      dbName: "",
      nameFa: "",
      password: "",
      companyName: "",
      orderTabletOffline: 0,
    },
  ]);
  const [validUser, setValidUser] = useState(false);
  const [alertVisible, setAlertVisible] = useState(false);

  const handleChangeTextUser = (inputText) => {
    setUserCode(inputText);
  };
  const handleChangeTextPass = (inputText) => {
    setPass(inputText);
  };

  const showAlert = () => {
    setAlertVisible(true);
  };

  const hideAlert = () => {
    setAlertVisible(false);
  };

  const retrieveUserData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");

      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);

        setUserCode(object.code.toString());
      }

      const jsonValuePassword = await AsyncStorage.getItem("@PassWord");

      if (jsonValuePassword !== null) {
        setPass(jsonValuePassword);
        //setpas(objectPassword.pass.toString());
        //console.log("************>>>", PassWord);
      } else {
        setPass("");
      }
    } catch (error) {
      console.log(error);
    }
  };

  const saveData = async (item) => {
    // await AsyncStorage.removeItem("userInfoTemp");
    try {
      //      const object = { name: 'John', age: 30 };

      const jsonValue = JSON.stringify(item);
      await AsyncStorage.setItem("@userInfoTemp", jsonValue);
      console.log("??????????", item);
    } catch (error) {}
  };

  const addVisitors = async (serverUrl1) => {
    setTestUrl2(serverUrl1);
    console.log(serverUrl1 + `User/getUserVisitor`);
    await axios.get(serverUrl1 + `User/getUserVisitor`).then((response) => {
      deleteAllVisitor();

      response.data.map((item) => {
        insertTableVisitors(
          item.codeVisitor,
          item.tilteVisitor,
          item.dbName,
          item.passWord,
          item.nameFa
        );
      });
    });
  };

  const setUrlHandle = () => {
    getTableServerIp((items) => {
      if (items.length > 0) {
        let s1 = items[0].S1;
        let s2 = items[0].S2;
        let s3 = items[0].S3;
        let s4 = items[0].S4;

        const serverUrl1 = "http://" + s1 + "." + s2 + "." + s3 + "." + s4 + ":5013/api/";
        const urlproductimag1 = "http://" + s1 + "." + s2 + "." + s3 + "." + s4 + ":5013/img/product/";
        setTestUrl(serverUrl1);

        if (serverUrl1.length <= 0) {
          Alert.alert("لطفا تنظیمات ارتباط با سرور رو انجام دهید");
        } else {
          setUrlServer(serverUrl1);
          setUrlProductImage(urlproductimag1);
          addVisitors(serverUrl1);
        }
      } else {
        const serverUrl1 = Urls.urlServer;
        const urlproductimag1 = Urls.usrlProductImage + "/img/product/";
        setTestUrl(serverUrl1);
        if (serverUrl1 && serverUrl1.length > 0) {
          setUrlServer(serverUrl1);
          setUrlProductImage(urlproductimag1);
          addVisitors(serverUrl1);
        }
      }
    });
  };
  useEffect(() => {
    // const serverUrl1 = getServerUrl();
    setUrlHandle();
  }, []);

  const loginSubmit = async () => {
    console.log("Login Function start");
    if (urlServer.length <= 0) {
      Alert.alert("ارتباط با سرور برقرار نیست");
    }

    setData({
      val: "0",
      code: "",
      userName: "",
      tabaghat: "",
      msg: "",
      dbName: "",
      nameFa: "",
      password: "",
      companyName: "",
      orderTabletOffline: 0,
    });

    getVisitorAuth(userCode, pass, (item) => {
      try {
        if (item.length > 0) {
          const object = {
            code: item[0].CodeVisitor,
            userName: item[0].TilteVisitor,
            dbName: item[0].DBName,
            val: item[0].val,
            msg: "",
            nameFa: item[0].NameFa,
            companyName: item[0].companyName,
            orderTabletOffline: item[0].orderTabletOffline,
          };

          setData(object);

          setUser(item);

          if (item[0].val == "1") {
            startLocationTracking(); //start get Location service

            saveData(object);

            AsyncStorage.setItem("@PassWord", pass);
            AsyncStorage.setItem("@UserName", userCode);

            navigation.navigate("Drawer");

            setValidUser(true);
          }
        } else {
          loginOnline();
        }
      } catch (error) {
        Alert.alert(error);
      }
    });
  };
  const savePassToStorager = async () => {
    await AsyncStorage.setItem("@PassWord", pass);
    await AsyncStorage.setItem("@UserName", userCode);
  };

  const loginOnline = async () => {
    try {
      console.log("loginOnline");
      console.log(urlServer + `User/getUser?user=${userCode}&pass=${pass}`);

      const res = await axios.get(
        urlServer + `User/getUser?user=${userCode}&pass=${pass}`
      );

      setData(res.data);
      setUser(res.data);

      if (res.data.val == "1") {
        startLocationTracking(); //start get Location service
        saveData(res.data);
        savePassToStorager();
        if (navigation && navigation.navigate) {
          navigation.navigate("Drawer");
        } else {
          console.log("مشکل در navigation");
        }
        setValidUser(true);
      } else {
        setValidUser(false);
        showAlert();
      }
    } catch (error) {
      console.log("خطا در درخواست:", error);

      Alert.alert(
        "خطا",
        "ارتباط با سرور برقرار نیست. لطفاً اینترنت خود را بررسی کنید."
      );

      setData({
        val: "0",
        msg: "ارتباط با سرور برقرار نیست: " + error,
      });
    }
  };

  const [isChecked, setChecked] = useState(false);
  useFocusEffect(
    React.useCallback(() => {
      console.log("Screen is focused");
      retrieveUserData();
      return () => {
        console.log("Screen is unfocused");
      };
    }, [])
  );

  useEffect(() => {
    const config = async () => {
      const { status: foregroundStatus } =
        await Location.requestForegroundPermissionsAsync();
      if (foregroundStatus === "granted") {
        const { status: backgroundStatus } =
          await Location.requestBackgroundPermissionsAsync();
        // if (backgroundStatus === "granted") {
        //   await Location.startLocationUpdatesAsync(LOCATION_TRACKING, {
        //     accuracy: Location.Accuracy.Balanced,
        //     timeInterval: 10000, // 10 seconds
        //   });
        // }
      }
    };

    config();
  }, []);

  return (
    <View style={styles.container}>
      {/* <Text style={styles.headreText}>ip server:{testUrl}</Text>
      <Text style={styles.headreText}>ip server2:{testUrl2}</Text> */}
      {/* <Text style={styles.headreText}>getSize : {hp(2)}</Text> */}
      {/* <Text style={styles.headreText}>getSize : {wp(6.2)}</Text> */}
      <CustomAlert
        visible={alertVisible}
        message={dataItem.msg}
        onClose={hideAlert}
      />
      <FontAwesome5
        name="user-lock"
        size={wp(6.2)}
        color="#5C8374"
        onPress={() => navigation.navigate("AdminPanel")}
      />

      {userCode == "7047" && pass == "60191363" && (
        <Button
          title=""
          onPress={() => navigationLOg.navigate("DebugLogsScreen")}
        ></Button>
      )}

      {/* <Button title="TestGps" onPress={() => navigation.navigate("TestGps2")} /> */}
      <View style={styles.textContainer}>
        <Image
          source={require("../assets/sinalogo.png")}
          style={{ height: wp(16.297), width: wp(16.297), borderRadius: 10 }}
        />

        {/* برای تست خطا: */}
        {/* <Button
          title="Test Error"
          onPress={() => {
            throw new Error("خطای تستی");
          }}
          color="red"
        /> */}

        <Text style={styles.headreText}>نرم افزار سینا</Text>
        <Text style={styles.headreText}>نسخه داشبورد مدیریت</Text>
        <AntDesign name="shoppingcart" size={wp(16.297)} color={colors.btn} />
      </View>
      {/* <Button
        title="get url"
        onPress={() => {
          const serverUrl1 = getServerUrl();
          setUrlServer(serverUrl1);
       
        }}
      /> */}
      {/* <Button title="Drop Visitors" onPress={() => dropTableVisitors()} /> */}
      {/* <Button title="Create Visitors" onPress={() => createTableVisitors()} /> */}
      {/* <Button
        title="get visitors"
        onPress={() =>
          getTableVisitors((tb) => {
          
          })
        }
      /> */}
      {/* <Button title="INsert Visitor" onPress={() => addVisitors()} /> */}
      {/* <Button
        title="Test Location From App Form"
        onPress={() => navigation.navigate(TestLocationTrackingTemp)}
      /> */}
      <View style={styles.inputContainer}>
        <View style={styles.inputView}>
          <TextInput
            style={styles.input}
            placeholder="کد کاربری"
            placeholderTextColor={colors.placeHolder}
            keyboardType="numeric"
            onChangeText={handleChangeTextUser}
            value={userCode}
          />
          <FontAwesome
            name="user-o"
            size={wp(6.2)}
            color={colors.placeHolder}
          />
        </View>
        <View style={styles.inputView}>
          <TextInput
            style={styles.input}
            placeholder="رمز عبور"
            placeholderTextColor={colors.placeHolder}
            onChangeText={handleChangeTextPass}
            value={pass}
            secureTextEntry={true}
            keyboardType="numeric"
          />
          <AntDesign name="lock" size={wp(6.2)} color={colors.placeHolder} />
        </View>

        <View style={styles.buttonView}>
          <TouchableOpacity style={styles.button} onPress={loginSubmit}>
            <Text
              style={{
                fontSize: wp(3.843),
                fontWeight: "600",
                color: colors.medium,
              }}
            >
              ورود به برنامه
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <StatusBar></StatusBar>
    </View>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: hp(2),
  },

  headreText: {
    color: "white",
    paddingVertical: 5,
    fontSize: wp(5.5),
    fontFamily: "Vazir",
  },
  textContainer: {
    justifyContent: "center",
    alignItems: "center",

    height: hp(38.5),
  },
  inputContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  inputView: {
    backgroundColor: colors.secondry,
    width: "80%",
    padding: hp(1.3),
    borderRadius: hp(4),
    flexDirection: "row",
    marginBottom: hp(1.3),
  },
  input: {
    width: "90%",
    paddingRight: hp(1.3),
    fontSize: wp(3.843),
    textAlign: "right",
  },
  buttonView: {
    width: "80%",
    marginVertical: hp(1.3),
  },
  button: {
    backgroundColor: colors.btn,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: hp(4),
    padding: hp(2),
  },
});

const saveLoaction = async (serverUrl, testData) => {
  try {
    const jsonValue = await AsyncStorage.getItem("@userInfoTemp");

    if (jsonValue !== null) {
      const object = JSON.parse(jsonValue);
      let db = object.dbName;

      const newTestData = {
        ...testData,
        codeKarbar: object.code.toString(), //کد کاربر را از اسینک استوریج میگیریم
      };
      console.log("name page: LoginScreen");
      console.log(
        serverUrl + `Location/insertLocation?dbName=${db}`,
        newTestData
      );
      await axios
        .post(serverUrl + `Location/insertLocation?dbName=${db}`, newTestData)
        .then((res) => {})
        .catch((error) => {});
    }
  } catch (error) {
  } finally {
  }
};

TaskManager.defineTask(LOCATION_TRACKING, async ({ data, error }) => {
  if (error) {
    return;
  }
  if (data) {
    const { locations } = data;
    let lat = locations[0].coords.latitude;
    let long = locations[0].coords.longitude;
    let speed = locations[0].coords.speed;

    const timestamp = new Date(Date.now()).toLocaleString();

    //  insertTableLocation(timestamp, lat, long, speed);

    const testData = {
      lat: lat.toString(),
      lon: long.toString(),
      dateTime: timestamp,
      recordType: "background",
      persianDate: moment().locale("fa").format("jYYYY/jMM/jDD"),
      codeKarbar: "",
    };

    getTableServerIp((items) => {
      if (items.length > 0) {
        let s1 = items[0].S1;
        let s2 = items[0].S2;
        let s3 = items[0].S3;
        let s4 = items[0].S4;

        let serverUrl = "http://" + s1 + "." + s2 + "." + s3 + "." + s4 + ":5013/api/";
        // saveLoaction(serverUrl, testData);
      }
    });
  }
});
