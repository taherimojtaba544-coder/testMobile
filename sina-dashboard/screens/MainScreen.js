import {
  Alert,
  Button,
  Dimensions,
  FlatList,
  Image,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState, version } from "react";
import colors from "../config/colors";
import InvoiceModal from "../modals/InvoiceModal";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Swiper from "react-native-swiper";
import moment from "moment-jalaali";
import DatabaseModal from "../modals/DatabaseModal";
import slides from "../config/slides";
import * as Location from "expo-location";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import {
  createTableVisitors,
  deleteAllVisitor,
  dropTableVisitors,
  getTableVisitors,
} from "../config/database/VisitorTable";
import axios from "axios";
import { useurlContext } from "../config/context/UrlContext";
import { useUserContext } from "../config/context/UserContext";
import SettingData from "../setting/SettingData";
import VersionModal from "../setting/VersionModal";
import images from "../setting/images";
const { width, height } = Dimensions.get("window");
const MainScreen = ({ route, navigation }) => {
  const { urlServer } = useurlContext();
  const { user } = useUserContext();
  let chunkSize = 8; // تعداد آیتم‌ها در هر صفحه
  if (height > 700) chunkSize = 8;
  else chunkSize = 8;
  const chunkArray = (array, size) => {
    const chunkedArray = [];
    for (let i = 0; i < array.length; i += size) {
      chunkedArray.push(array.slice(i, i + size));
    }
    return chunkedArray;
  };
  const renderFlatList = (dataChunk) => {
    return (
      <View
        style={{
          height: "100%",
          justifyContent: "center",
          alignItems: "center",
          marginTop: hp(2.5605),
        }}
      >
        <FlatList
          data={dataChunk}
          renderItem={({ item }) => (
            <View style={styles.viewItem}>
              <TouchableOpacity
                style={styles.items}
                onPress={() => {
                  if (item.nav == "KartexKala") {
                    navigation.navigate(item.nav, {
                      codeProductRout: "",
                      codeStoreRout: "",
                    });
                  } else if (item.nav == "Invoice") {
                    goToInvoiceModal(true);
                  } else if (item.nav == "Order") {
                    navigation.navigate(item.nav, {
                      itemSend: [],
                    });
                  } else {
                    navigation.navigate(item.nav);
                  }
                }}
              >
                <Image
                  source={images[item.nav]}
                  style={{ height: hp(6.91341), width: hp(6.91341) }}
                  resizeMode="cover"
                />

                <Text style={styles.textItem}>{item.title}</Text>
              </TouchableOpacity>
            </View>
          )}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
        />
      </View>
    );
  };
  console.log(";main scrennnnnnnnnnnnnnnhn");
  //const chunkedData = chunkArray(slides, chunkSize);
  const [menuData, setMenuData] = useState();
  const [chunkedData, seChunkedData] = useState([
    {
      id: 0,
      title: "",
      img: "",
      nav: "",
    },
  ]);

  //---------------------------------------------------------------------
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [dataBaseModalVisible, setDataBaseModalVisible] = useState(false);
  console.log(";main 111111111111");
  const [userData, setUserData] = useState([
    {
      code: 0,
      userName: "",
      msg: "",
      tabaghat: "",
      val: 1,
      dbName: "",
      nameFa: "",
      companyName: "",
    },
  ]);
  const [showModalVersion, setShowModalVersion] = useState(false);

  console.log(";main 2020202020202020202020202202020202");
  console.log(
    "--------------------------------------------------------------------------------------------------------------"
  );
  const currentDate = moment().locale("fa").format("jYYYY/jMM/jDD");
  console.log(currentDate);
  const dayOfWeek = moment().locale("fa").format("dddd");
  console.log(dayOfWeek);
  function translateDayOfWeek(dayOfWeek) {
    switch (dayOfWeek) {
      case "Saturday":
        return "شنبه";
      case "Sunday":
        return "یک‌شنبه";
      case "Monday":
        return "دوشنبه";
      case "Tuesday":
        return "سه‌شنبه";
      case "Wednesday":
        return "چهارشنبه";
      case "Thursday":
        return "پنج‌شنبه";
      case "Friday":
        return "جمعه";
      default:
        return dayOfWeek;
    }
  }
  const translatedDayOfWeek = translateDayOfWeek(dayOfWeek);
  console.log(translatedDayOfWeek);
  console.log(
    "1^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "2^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "3^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "4^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "5^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "6^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "7^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "8^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "9^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "10^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "11^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "12^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "13^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "174^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "15^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "16^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  console.log(
    "17^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  const goToMandeHesab = () => {
    navigation.navigate("CustomerAccountBalance");
  };
  const goToInvoiceModal = (bool) => {
    setIsModalVisible(bool);
    route.params.isModalVisible1 = bool;
  };

  const goToDatabaseModal = (bool) => {
    console.log(
      "^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
    );
    setDataBaseModalVisible(bool);
    console.log(userData.code);
  };
  const goToVersionModal = (bool) => {
    setShowModalVersion(bool);
  };
  useEffect(() => {
    console.log("55555555555555");
    retrieveUserData();
  }, [dataBaseModalVisible]);
  useEffect(() => {
    console.log("4444444444444444444444");
    goToInvoiceModal(route.params.isModalVisible1);
  }, [route.params.isModalVisible1]);

  const getVersionOfApp = async () => {
    console.log(
      "******************************************************************************************"
    );
    console.log(urlServer + `setting/getSettingVersions?dbName=${user.dbName}`);
    await axios
      .get(urlServer + `setting/getSettingVersions?dbName=${user.dbName}`)
      .then((response) => {
        console.log("Version of APP : ", response.data);
        let localVersion = SettingData.versionApp;
        let dbVersion = response.data[0].version;
        console.log("localVersion:", localVersion);
        console.log("dbVersion:", dbVersion);
        SettingData.isRequired = true;
        console.log("SettingData.isRequired:", SettingData.isRequired);
        if (localVersion !== dbVersion) {
          console.log("version is noe match");
          setShowModalVersion(true);
        } else {
          console.log("version is match");
          setShowModalVersion(false);
        }
      });
  };

  const getMenusList = async () => {
    console.log("User---------->", user);
    console.log(
      urlServer + `setting/getMenus?dbName=${user.dbName}&user=${user.code}`
    );
    console.log(
      "2******************************************************************************************"
    );
    await axios
      .get(
        urlServer + `setting/getMenus?dbName=${user.dbName}&user=${user.code}`
      )
      .then((response) => {
        console.log(response.data);
        setMenuData(response.data);
        seChunkedData(chunkArray(response.data, chunkSize));
      });
  };
  useEffect(() => {
    getPermossions();
    console.log("//////////////////////////////////////////////////");
    getVersionOfApp();
    console.log("//////////////////////////////////////////////////");
    getMenusList();
  }, []);
  const getPermossions = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      console.error("Permission to access location was denied");
      return;
    }
  };
  const retrieveUserData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      console.log("666666666666666", jsonValue);
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        console.log("7777777777", object);
        setUserData(object);
        console.log(userData);
        console.log("userDate.namefa:", userData.nameFa);
      }
    } catch (error) {
      console.log("خطا در بازیابی اطلاعات:", error);
    }
  };

  return (
    <View style={[styles.container]}>
      {/* <Button title="TestGps" onPress={() => navigation.navigate("TestGps")} /> */}

      {/* <Text style={{ color: "#fff" }}>{wp(7.639)}</Text>
      <Text style={{ color: "#fff" }}>{Dimensions.get("window").height}</Text>
      <Text style={{ color: "#fff" }}>{Dimensions.get("window").width}</Text> */}
      <Modal
        visible={showModalVersion}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          goToVersionModal(false);
        }}
      >
        <VersionModal changeModalVisible={goToVersionModal} />
      </Modal>

      <Modal
        transparent={true}
        animationType="fade"
        visible={dataBaseModalVisible}
        onRequestClose={() => {
          goToDatabaseModal(false);
        }}
      >
        <DatabaseModal
          changeModalVisible={goToDatabaseModal}
          userCode={userData.code}
          databaseDefault={userData.dbName}
        />
      </Modal>

      <View style={styles.header}>
        <Ionicons
          name="menu"
          size={hp(4.1)}
          color="#ccc"
          style={{ position: "absolute", top: hp(2.5605), left: wp(5.0926) }}
          onPress={() => navigation.openDrawer()}
        />
        <TouchableOpacity
          style={{
            height: hp(4.1),
            width: hp(4.1),
            position: "absolute",
            top: hp(2.5605),
            right: wp(2.5463),
          }}
          //  onPress={() => setDataBaseModalVisible(true)}
          onPress={() => goToDatabaseModal(true)}
        >
          <Image
            source={require("./../assets/changeDb.png")}
            style={{
              height: hp(4.1),
              width: hp(4.1),
            }}
          />
        </TouchableOpacity>
        <Text
          style={[styles.textItem, { fontSize: hp(2.5605), color: "#D0F288" }]}
        >
          نرم افزار پخش مویرگی سینا
        </Text>
        <Text style={[styles.textItem, { fontSize: hp(2.4) }]}>
          {userData.companyName}
        </Text>

        <Text style={styles.textItem}>سال مالی:{userData.nameFa}</Text>
        <View
          style={{
            width: "100%",
            height: hp(0.128),
            backgroundColor: "#fff",
            marginBottom: hp(1.5),
            marginTop: hp(0.64),
          }}
        ></View>
        <View
          style={{
            width: "100%",

            flexDirection: "row-reverse",
          }}
        >
          <View style={{ alignItems: "center", flexDirection: "row-reverse" }}>
            <Image
              source={require("./../assets/user.png")}
              style={{
                height: wp(16.2965),
                width: wp(16.2965),
                borderRadius: wp(16.2965) / 2,
                backgroundColor: "gray",
                marginLeft: 5,
              }}
            />
            <View>
              <Text style={styles.textItem}>کد کاربر:{userData.code}</Text>
              <Text style={styles.textItem}>نام کاربر:{userData.userName}</Text>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              flex: 1,
              justifyContent: "flex-end",
            }}
          >
            <Text
              style={[
                styles.textItem,
                {
                  fontFamily: "Vazir",
                  marginLeft: 5,
                },
              ]}
            >
              {translatedDayOfWeek}
            </Text>
            <Text
              style={[
                styles.textItem,
                {
                  fontFamily: "Yekan",
                  marginLeft: 5,
                },
              ]}
            >
              {currentDate}
            </Text>
          </View>
        </View>
      </View>
      <Modal
        transparent={true}
        animationType="fade"
        visible={isModalVisible}
        onRequestClose={() => {
          goToInvoiceModal(false);
        }}
      >
        <InvoiceModal changeModalVisible={goToInvoiceModal} />
      </Modal>

      <Swiper>
        {chunkedData.map((dataChunk, index) => (
          <View key={index}>{renderFlatList(dataChunk)}</View>
        ))}
      </Swiper>
    </View>
  );
};

export default MainScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  header: {
    backgroundColor: "#454545",
    padding: hp(1.94),

    width: "100%",
    fontFamily: "Vazir",
    alignItems: "center",
    borderBottomRightRadius: hp(6.41),
    borderBottomLeftRadius: hp(6.41),
  },
  items: {
    width: wp(25.4634),
    //width: "30%",
    height: hp(12.8026),
    //height: "40%",
    backgroundColor: "gray",
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  textItem: { color: "#fff", fontFamily: "Vazir", fontSize: wp(3.0556) },
  viewItem: {
    flexDirection: "row-reverse",
    justifyContent: "space-around",
    marginTop: hp(1.94),
    marginHorizontal: wp(7.639),
  },
});
