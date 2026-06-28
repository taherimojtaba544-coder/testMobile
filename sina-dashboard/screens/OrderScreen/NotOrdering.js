import { Alert, StyleSheet, Text, View } from "react-native";
import React, { useEffect, useState } from "react";
import colors from "../../config/colors";
import * as Location from "expo-location";
import {
  Ionicons,
  AntDesign,
  MaterialIcons,
  FontAwesome,
} from "@expo/vector-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { useNavigation } from "@react-navigation/native";
import { Button } from "react-native";
import { TextInput } from "react-native";
import { TouchableOpacity } from "react-native";
import { Modal } from "react-native";
import CustomerList from "../../modals/CustomerList";
import axios from "axios";

import { useurlContext } from "../../config/context/UrlContext";
import { useUserContext } from "../../config/context/UserContext";
import AppPicker from "../../components/AppPicker";
import AnimatedLottieView from "lottie-react-native";
const NotOrdering = ({ route }) => {
  const { urlServer } = useurlContext();
  const { user } = useUserContext();
  const { itemSend } = route.params;
  console.log(itemSend);
  const navigation = useNavigation();
  const [isSaved, setIsSaved] = useState(false);
  const [errorLog, setErrorLog] = useState({
    err: false,
    titleErr: "",
  });
  const [isCusomerModalVisible, setIsCustomerModalVisible] = useState(false);
  const [tafzil, setCodeTafzil] = useState({
    codeTafzil:
      itemSend.codeTafzil !== undefined ? itemSend.codeTafzil.toString() : "",
    title: itemSend.title || "",
  });
  const [location, setLocation] = useState({
    lat: "",
    lon: "",
  });
  const [listPicker, setListPicker] = useState([]);
  const [selectedValuePicker, setSelectedValuePicker] = useState(listPicker[0]);
  const goToCustomerModal = (bool) => {
    setIsCustomerModalVisible(bool);
  };
  const handleChangeTextTafzil = (selectedCustomer) => {
    setCodeTafzil({
      codeTafzil: selectedCustomer.codeTafzil.toString(),
      title: selectedCustomer.title,
    });
  };
  const handleChangeTitle = (value) => {
    console.log("handleChangeMonthName::::", value);
  };
  const getLocation = async () => {
    console.log("code visitor,", user);

    setIsSaved(false);
    setErrorLog({ err: false, titleErr: "" });
    if (!selectedValuePicker) {
      Alert.alert("توجه ", "علت عدم سفارش را انتخاب کنید");
      return;
    }
    if (!tafzil.codeTafzil) {
      Alert.alert("توجه ", "کد مشتری راوارد کنید");
      return;
    }
    if (!tafzil.title) {
      Alert.alert("توجه ", "نام مشتری اجباری است");
      return;
    }
    console.log("get location");
    // دریافت موقعیت جغرافیایی فعلی
    let location = await Location.getCurrentPositionAsync({})
      .then((loc) => {
        console.log("lattttttttttttt:", loc.coords.latitude);
        console.log("lonnnnnnnnnnnnn:", loc.coords.longitude);
        setLocation({
          lat: loc.coords.latitude,
          lon: loc.coords.longitude,
        });
        addNotOrderingToServer(loc.coords.latitude, loc.coords.longitude);
      })
      .catch((error) => {
        console.log("errorrrrrrrrrr", error);
      })
      .finally(() => {
        console.log("finally ocured");
      });
    console.log("sssssss");
  };
  const addNotOrderingToServer = async (lat, lon) => {
    console.log(
      urlServer +
        `Order/addNotOrdering?dbName=${user.dbName}&customerCode=${tafzil.codeTafzil}&` +
        `customerName=${tafzil.title}&reason=${selectedValuePicker.label}&lat=${lat}&lon=${lon}&karbar=${user.code}`
    );
    await axios
      .post(
        urlServer +
          `Order/addNotOrdering?dbName=${user.dbName}&customerCode=${tafzil.codeTafzil}&` +
          `customerName=${tafzil.title}&reason=${selectedValuePicker.label}&lat=${lat}&lon=${lon}&karbar=${user.code}`
      )
      .then((res) => {
        console.log(res.data);
        if (res.data == -1000) {
          setErrorLog({
            err: true,
            titleErr: `برای مشتری ${tafzil.title}عدم سفارش ثبت شده است.
        نمیتوانید مجددا ثبت کنید`,
          });
          console.log("Error", errorLog);
        } else setIsSaved(true);
      })
      .catch((error) => {
        console.log(error);
        setErrorLog({ err: true, titleErr: "خطا در ثبت اطلاعات" });
      });
  };
  const getReasonsNotOrdering = async () => {
    console.log(
      urlServer + `Order/getReasonsNotOrdering?dbName=${user.dbName}`
    );
    await axios
      .get(urlServer + `Order/getReasonsNotOrdering?dbName=${user.dbName}`)
      .then((res) => {
        console.log(res.data);
        const List1 = [];

        res.data.map((item) => {
          List1.push({
            value: item.id,
            label: item.title,
          });
        });
        setListPicker(List1);
      })
      .catch((error) => {
        console.log(error);
      });
  };
  const Header = () => {
    return (
      <View style={styles.header}>
        <Text style={styles.txtHeader}>ثبت عدم سفارش</Text>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={hp(4)}
          color="#DFD7BF"
          style={{ position: "absolute", top: hp(0.64), left: wp(2.83) }}
          onPress={() => navigation.goBack()}
        />
        <AntDesign
          name="home"
          size={hp(4)}
          color="#DFD7BF"
          style={{ position: "absolute", top: hp(0.64), right: wp(2.83) }}
          onPress={() => navigation.navigate("Drawer")}
        />
      </View>
    );
  };
  const Body = () => {
    return (
      <View style={styles.body}>
        {isSaved && !errorLog.err ? (
          <View style={{ justifyContent: "center", alignItems: "center" }}>
            <AnimatedLottieView
              source={require("../../assets/Jsons/completed1.json")}
              autoPlay
              loop={false} // اجرای انیمیشن بدون حالت لوپ
              style={{ width: 256, height: 256 }}
              speed={2}
            />
            <Text style={styles.textInfo}>
              {" "}
              عدم سفارش مشتری {tafzil.title} ثبت شد
            </Text>
            <TouchableOpacity
              style={{ flexDirection: "row-reverse" }}
              onPress={() => navigation.navigate("Drawer")}
            >
              <Text
                style={{
                  color: "#7C81AD",
                  fontFamily: "Vazir",
                  marginLeft: 2,
                }}
              >
                بازگشت
              </Text>

              <Ionicons name="return-down-back" size={24} color="#7C81AD" />
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text style={styles.txtSearch}>کد مشتری</Text>
              <TextInput
                placeholder="کد مشتری "
                style={styles.input}
                value={tafzil.codeTafzil}
              />
              <TouchableOpacity
                style={[styles.btnSelect]}
                onPress={() => {
                  setIsCustomerModalVisible(true);
                  setErrorLog({ err: false, titleErr: "" });
                  console.log(isCusomerModalVisible);
                }}
              >
                <MaterialIcons name="search" style={styles.btnIcon} />
              </TouchableOpacity>
            </View>
            {tafzil.title !== "" ? (
              <View
                style={{
                  flexDirection: "row-reverse",
                  marginTop: hp(0.64),
                  // backgroundColor: "green",
                }}
              >
                <Text style={styles.txtSearch}>عنوان مشتری</Text>
                <Text style={styles.inputTafzil}>{tafzil.title}</Text>
              </View>
            ) : null}
            <View
              style={{
                flexDirection: "row-reverse",
                marginTop: hp(0.64),
                // backgroundColor: "green",
                alignItems: "center",
              }}
            >
              <Text style={styles.txtSearch}>علت عدم سفارش</Text>
              <AppPicker
                icon="apps"
                items={listPicker}
                placeholder="علت عدم سفارش را انتخاب کنید"
                selectedItem={selectedValuePicker}
                onSelectedItem={(item) => {
                  setSelectedValuePicker(item);
                  console.log("&&&&&&&&&&&&&", item.value);
                  handleChangeTitle(item.value);
                }}
                countCol={1}
                width={"100%"}
                style={styles.pickerStyle}
                selectedTextStyle={{ color: colors.ligth }}
              />
            </View>

            <View
              style={{
                flexDirection: "row-reverse",
                marginTop: hp(2),

                paddingLeft: wp(19),
                // backgroundColor: "red",
              }}
            >
              <TouchableOpacity
                style={[styles.btnSave, { flex: 1, justifyContent: "center" }]}
                onPress={() => {
                  getLocation();
                }}
              >
                <FontAwesome
                  name="check-square-o"
                  size={wp(4.59)}
                  color="#2B3499"
                />
                <Text style={styles.textSave}>ثبت اطلاعات</Text>
              </TouchableOpacity>
            </View>
            {errorLog.err && (
              <View style={styles.errorContainer}>
                <AnimatedLottieView
                  source={require("../../assets/Jsons/Error.json")}
                  autoPlay
                  loop={false} // اجرای انیمیشن بدون حالت لوپ
                  style={{ width: 100, height: 100 }}
                  speed={2}
                />
                <Text
                  style={{
                    color: "#F3B664",
                    fontWeight: "700",
                    fontFamily: "Vazir",
                    marginTop: 5,
                  }}
                >
                  (خطا)
                </Text>
                <Text style={styles.textInfoError}>{errorLog.titleErr}</Text>
              </View>
            )}
          </>
        )}
      </View>
    );
  };
  const CustomerModal = () => {
    return (
      <Modal
        transparent={true}
        animationType="fade"
        visible={isCusomerModalVisible}
        onRequestClose={() => {
          goToCustomerModal(false);
        }}
      >
        <CustomerList
          changeModalVisible={goToCustomerModal}
          getCodeTafzil={handleChangeTextTafzil}
        />
      </Modal>
    );
  };
  useEffect(() => {
    getReasonsNotOrdering();
    setErrorLog({ err: false, titleErr: "" });
  }, []);
  return (
    <View style={styles.container}>
      <Header />
      <Body />
      <CustomerModal />
    </View>
  );
};

export default NotOrdering;

const styles = StyleSheet.create({
  body: {
    backgroundColor: "#454545",
    padding: 10,
    marginTop: 5,
    flex: 1,
    width: "100%",
    borderRadius: 4,
  },
  btnSelect: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#D8D9DA",
    width: wp(6.1111),
    borderRadius: 5,
    marginRight: 5,
  },
  btnIcon: {
    fontSize: wp(4.59),
    color: "#000",
  },
  btnSave: {
    backgroundColor: "#F29727",
    borderRadius: 10,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    flexDirection: "row-reverse",
  },
  container: {
    backgroundColor: colors.primary,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    height: "100%",
  },
  errorContainer: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    borderWidth: 0.5,
    marginHorizontal: 20,
    borderColor: "#F49D1A",
    borderRadius: 15,
    paddingTop: 10,
  },
  header: {
    backgroundColor: "#454545",
    paddingVertical: hp(1.94),
    paddingHorizontal: wp(3.85),
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  input: {
    backgroundColor: "#ccc",
    color: "#000",

    borderRadius: 5,
    paddingRight: wp(2.5463),
    paddingLeft: wp(2.5463),
    textAlign: "right",
    fontFamily: "Yekan",
    fontSize: wp(3.0556),
  },
  inputTafzil: {
    color: "#F49D1A",
    fontFamily: "Vazir",
    flex: 1,
    // width: "80%",
    borderWidth: 1,
    borderColor: "#F49D1A",
    paddingVertical: hp(0.64),
    paddingHorizontal: wp(1.2731),
    borderRadius: 5,
    fontSize: wp(3.0556),
    //   alignSelf: "flex-start",
  },
  pickerStyle: {
    borderWidth: 1,
    borderColor: "#F49D1A",
    padding: 5,
    marginVertical: 5,
    borderRadius: 5,
    flexDirection: "row",
    width: "80%",
  },
  txtHeader: {
    color: "#fff",
    fontWeight: "500",
    fontSize: wp(3.85),
    fontFamily: "Vazir",
  },
  txtSearch: {
    color: "#ccc",
    fontFamily: "Vazir",
    // fontSize: wp(3.0556),
    marginLeft: hp(0.64),
    width: wp(17.9),
    textAlign: "left",
    marginTop: hp(0.26),
  },
  textSave: {
    fontFamily: "Vazir",
    color: "#000",
    // fontSize: wp(3.0556),
    marginRight: 10,
    fontWeight: "bold",
  },
  textInfo: {
    color: "#ccc",
    fontFamily: "Vazir",
    padding: 10,
    marginTop: -64,
  },
  textInfoError: {
    color: "#F3B664",
    fontFamily: "Vazir",
    padding: 10,
    marginTop: 15,
  },
});
