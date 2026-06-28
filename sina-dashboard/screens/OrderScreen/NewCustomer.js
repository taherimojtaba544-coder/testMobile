import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useEffect, useState } from "react";
import { Animated } from "react-native";
import { TextInput } from "react-native";

import { ScrollView } from "react-native";
import { Button } from "react-native";
import FloatingLabelInput from "../../config/components/FloatingLabelInput";
import colors from "../../config/colors";
import {
  MaterialCommunityIcons,
  AntDesign,
  Ionicons,
} from "@expo/vector-icons";

import ToastNotification from "../../config/ToastNotification";
import { Modal } from "react-native";

import { FlatList } from "react-native-gesture-handler";
import { getCustomerGroup } from "../../config/database/CustomerGroupTable";
import * as Location from "expo-location";
import moment from "moment-jalaali";
import LottieView from "lottie-react-native";
import {
  createTableCustomer,
  dropCustomer,
  getCustomers,
  insertCustomerFromDevice,
} from "../../config/localDatabase";
import { useUserContext } from "../../config/context/UserContext";
import { useurlContext } from "../../config/context/UrlContext";
import axios from "axios";

const currentDate = moment().locale("fa").format("jYYYY/jMM/jDD");
const NewCustomer = ({ navigation, isFromNewOrder, onBack }) => {
  console.log("isFromNewOrder", isFromNewOrder);
  const handleBackButtonPress = () => {
    // انجام مراحل مربوط به دکمه بازگشت
    // ...

    // فراخوانی تابع متناسب با بازگشت به Order و ارسال کد کاربر
    onBack(newCustomerCode, title, selectedGroup);
  };

  const { user } = useUserContext();
  const { urlServer } = useurlContext();
  console.log("user:", user);
  const [value, setValue] = useState("");
  const [error, setError] = useState(null);
  const [showModalTabaghe, setShowModalTabaghe] = useState(false);

  const [title, setTitle] = useState("");
  const [address, setAddress] = useState("");
  const [tel, setTel] = useState("");
  const [mobile, setMobile] = useState("");
  const [codeMelli, setCodeMelli] = useState("");
  const [titleFrooshgah, setTitleFrooshgah] = useState("");
  const [sharh, setSharh] = useState("");

  const [isTitleValid, setIsTitleValid] = useState(true); // وضعیت ولیدیشن عنوان مشتری
  const [showNotifyTitle, setShowNotifyTitle] = useState(false);
  const [showNotifySendToServer, setShowNotifySendToSever] = useState(false);
  const [showErrorSendToServer, setShowErrorSendToSever] = useState(false);
  const [showInsertOkNotify, setShowInserOKtNotify] = useState(false);
  const [showInsertErrorNotify, setShowInsertErrorNotify] = useState(false);
  const [newCustomerCode, setNewCustomerCode] = useState("");

  const [selectedGroup, setSelectdGroup] = useState({
    codeTabaghe: "",
    nameTabaghe: "",
  });
  const [location, setLocation] = useState({
    lat: "",
    lon: "",
  });
  const [customerObject, setCustomerObject] = useState([
    {
      codeTafzil: "",
      title,
      address,
      tel,
      codeTabaghe: "",
      nameTabaghe: "",
      mobile,
      codeMelli,
      onvanFrooshgah: "",
      tozihat: "",
      lat: "",
      lon: "",
      visitorCode: "",
    },
  ]);
  const getLocation = async () => {
    console.log("get Location Runnnnnnnnnnnnnn");
    // دریافت موقعیت جغرافیایی فعلی
    let location = await Location.getCurrentPositionAsync({})
      .then((loc) => {
        console.log("lattttttttttttt:", loc.coords.latitude);
        console.log("lonnnnnnnnnnnnn:", loc.coords.longitude);
        setLocation({
          lat: loc.coords.latitude,
          lon: loc.coords.longitude,
        });
      })
      .catch((error) => {
        console.log("errorrrrrrrrrr", error);
      });
  };
  const handleTitleBlur = () => {
    // انجام ولیدیشن و تنظیم وضعیت ولیدیشن
    if (title.trim() === "") {
      setIsTitleValid(false);
    } else {
      setIsTitleValid(true);
    }
  };
  const handleTitleChange = (text) => {
    if (text.trim() === "") {
      setIsTitleValid(false);
    } else {
      setIsTitleValid(true);
    }
    setTitle(text);
  };

  useEffect(() => {
    console.log("RUUUUUUUUUUUNNNNNNNNNNNNNNNNN USEEFECTTTTTTTTTT");
    getLocation();
  }, []);
  const ModalTabagheMoshtari = ({ showModalTabaghe }) => {
    console.log("1");
    const [customerGroupList, setCustomerGroupList] = useState([]);

    useEffect(() => {
      console.log("2", showModalTabaghe);
      if (showModalTabaghe) {
        console.log("3");
        getCustomerGroup((response) => {
          console.log("responseresponseresponse", response);
          setCustomerGroupList(response);

          return response;
        });
      }
    }, [showModalTabaghe]);

    console.log("customerGroupList", customerGroupList);
    return (
      <Modal
        animationType={"fade"}
        transparent={true}
        visible={showModalTabaghe}
        onRequestClose={() => {
          console.log("Modal has been closed.");
        }}
        style={{ justifyContent: "center", flex: 1 }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modal}>
            <View style={[styles.headerModal]}>
              <Text>لطفا طبقه مشتری را انتخاب کنید</Text>
              <View
                style={{
                  position: "absolute",
                  left: 5,
                  top: 5,
                }}
              >
                <AntDesign
                  name="close"
                  size={24}
                  color="red"
                  onPress={() => setShowModalTabaghe(false)}
                />
              </View>
            </View>
            <View style={{ width: "80%", marginBottom: 15 }}>
              <FlatList
                data={customerGroupList}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={{
                      paddingHorizontal: 15,
                      paddingVertical: 10,
                      backgroundColor: "#F1D4E5",
                      marginBottom: 5,
                      borderRadius: 5,
                    }}
                    onPress={() => {
                      console.log("item", item);
                      console.log("CodeTbaghe:", item.CodeTabaghe);
                      console.log("nameTabaghe:", item.NameTabaghe);
                      setSelectdGroup({
                        codeTabaghe: item.CodeTabaghe,
                        nameTabaghe: item.NameTabaghe,
                      });
                      setShowModalTabaghe(false);
                    }}
                  >
                    <Text>{item.NameTabaghe}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>
          </View>
        </View>
      </Modal>
    );
  };
  const insertCustomerToServer = async (db, item) => {
    try {
      console.log("New Customerrrrrrrrr insertCustomerToServer:", item);
      console.log(urlServer + `Order/insertNewCustomer?dbName=${db}`);
      const response = await axios
        .post(urlServer + `Order/insertNewCustomer?dbName=${db}`, item)
        .then((res) => {
          console.log(res, "New Customerrrrrrrrr END");
          setShowNotifySendToSever(true);
          setTimeout(() => {
            setShowNotifySendToSever(false);
            // navigation.goBack();
          }, 2000);
        })
        .catch((error) => {
          console.log(error);
          setShowErrorSendToSever(true);
          setTimeout(() => {
            setShowErrorSendToSever(false);
          }, 2000);
        });
    } catch (error) {
      console.log(error);
      setShowErrorSendToSever(true);
      setTimeout(() => {
        setShowErrorSendToSever(false);
      }, 2000);
    }
  };

  return (
    <View style={styles.container}>
      {/* <Text style={styles.txtHeader}>{user.code}</Text> */}
      {/* <Text style={styles.txtHeader}>{user.dbName}</Text> */}
      {/* <Button
        title="cleck"
        onPress={() => {
          // dropCustomer();
          // createTableCustomer();
          getCustomers((items) => console.log(items));
        }}
      /> */}
      {/* <Button
        title="test"
        onPress={() => {
          const currentTime = moment().format("HH:mm:ss").replaceAll(":", "");
          console.log(currentTime);
        }}
      /> */}
      {showModalTabaghe && (
        <ModalTabagheMoshtari showModalTabaghe={showModalTabaghe} />
      )}
      <View style={styles.header}>
        <Text style={styles.txtHeader}>معرفی مشتری جدید</Text>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 15, left: 15 }}
          onPress={() =>
            isFromNewOrder ? handleBackButtonPress() : navigation.goBack()
          }
        />
      </View>
      {!showInsertOkNotify && (
        <View style={styles.body}>
          <View style={styles.rowContainer}>
            <View style={[styles.halfWidth, { position: "relative" }]}>
              <FloatingLabelInput
                label="طبقه مشتری"
                value={selectedGroup.nameTabaghe}
                mtop={6}
                editable={false}
              />
              <TouchableOpacity
                style={{
                  position: "absolute",
                  top: 42,
                  left: 5,
                  borderRightColor: "#aaa",
                  borderRightWidth: 1,
                  zIndex: 10,
                }}
                onPress={() => setShowModalTabaghe(true)}
              >
                <AntDesign name="arrowdown" size={28} color="#ccc" />
              </TouchableOpacity>
            </View>
            <View style={styles.halfWidth}>
              <FloatingLabelInput
                label="عنوان مشتری"
                value={title}
                mtop={6}
                onBlur={handleTitleBlur} // اضافه کردن onBlur برای ولیدیشن
                error={!isTitleValid} // اضافه کردن وضعیت ولیدیشن به کامپوننت
                onChangeText={handleTitleChange} // تغییر handleTitleChange به جای setTitle
              />
            </View>
          </View>
          <FloatingLabelInput
            label="آدرس مشتری"
            value={address}
            onChangeText={setAddress}
          />
          <View style={styles.rowContainer}>
            <View style={styles.halfWidth}>
              <FloatingLabelInput
                label="تلفن"
                value={tel}
                onChangeText={setTel}
              />
            </View>
            <View style={styles.halfWidth}>
              <FloatingLabelInput
                label="موبایل"
                value={mobile}
                onChangeText={setMobile}
              />
            </View>
          </View>

          <View style={styles.rowContainer}>
            <View style={styles.halfWidth}>
              <FloatingLabelInput
                label="کد ملی"
                value={codeMelli}
                onChangeText={setCodeMelli}
              />
            </View>
            <View style={styles.halfWidth}>
              <FloatingLabelInput
                label="عنوان فروشگاه"
                value={titleFrooshgah}
                onChangeText={setTitleFrooshgah}
              />
            </View>
          </View>
          <FloatingLabelInput
            label="توضیحات"
            value={sharh}
            onChangeText={setSharh}
          />

          <TouchableOpacity
            style={styles.btnAdd}
            onPress={() => {
              if (!title) {
                handleTitleChange(title);
                console.log("onvan moshatari elzami ast");
                setShowNotifyTitle(true);
                setTimeout(() => {
                  setShowNotifyTitle(false);
                }, 2000);
              } else {
                console.log("aaaaaaaaaa", title);
                console.log(new Date().getTime());

                const formattedDate = currentDate.replaceAll("/", "");
                const currentTime = moment()
                  .format("HH:mm:ss")
                  .replaceAll(":", "");
                const uniqueCode = `${currentTime}${formattedDate}${user.code}`;
                setNewCustomerCode(uniqueCode);
                insertCustomerFromDevice(
                  uniqueCode,
                  title,
                  address,
                  tel,
                  selectedGroup.codeTabaghe,
                  selectedGroup.nameTabaghe,
                  mobile,
                  codeMelli,
                  titleFrooshgah,
                  sharh,
                  location.lat,
                  location.lon,
                  user.code.toString(),
                  (successResult) => {
                    // اجرا در صورت موفقیت
                    console.log("Successful insert:", successResult);
                    setShowInserOKtNotify(true);
                    setCustomerObject([
                      {
                        codeTafzil: uniqueCode,
                        title: title,
                        address: address,
                        tel: tel,
                        codeTabaghe: selectedGroup.codeTabaghe,
                        nameTabaghe: selectedGroup.nameTabaghe,
                        mobile: mobile,
                        codeMelli: codeMelli,
                        OnvanFrooshgah: titleFrooshgah,
                        tozihat: sharh,
                        lat: location.lat.toString(),
                        lon: location.lon.toString(),
                        visitorCode: user.code.toString(),
                      },
                    ]);
                    // setTimeout(() => {
                    //   setShowInserOKtNotify(false);
                    // }, 2000);
                  },
                  (error) => {
                    console.log("]طاااااااااااااااااااااااااااااااا");
                    // اجرا در صورت خطا
                    console.error("Error during insert:", error);
                    setShowInsertErrorNotify(true);
                    setTimeout(() => {
                      setShowInsertErrorNotify(false);
                    }, 2000);
                  }
                );
              }
            }}
          >
            <MaterialCommunityIcons
              name="check-bold"
              size={28}
              color="#0D1282"
            />
            <Text style={styles.txtBtnAdd}>ثبت مشتری </Text>
          </TouchableOpacity>
        </View>
      )}

      {showInsertOkNotify && (
        <View style={styles.bodyInserted}>
          <LottieView
            source={require("../../assets/Jsons/completed1.json")}
            autoPlay
            loop={false} // اجرای انیمیشن بدون حالت لوپ
            autoSize={true}
            style={{
              width: 256,
              height: 256,

              marginTop: -60,
            }}
            speed={2}
          />
          <Text
            style={{
              color: "#F0DE36",
              fontSize: 20,
              fontFamily: "Vazir",
              marginTop: -80,
              fontWeight: "bold",
            }}
          >
            مشتری جدید ثبت شد
          </Text>

          <Text
            style={{
              color: "#fff",
              fontSize: 18,
              fontFamily: "Vazir",
              marginTop: 20,
            }}
          >
            کد مشتری ایجاد شده : {newCustomerCode}
          </Text>

          <TouchableOpacity
            style={[styles.btnAdd, { borderRadius: 15, width: "70%" }]}
            onPress={() => {
              console.log(customerObject);
              console.log(user.dbName);
              insertCustomerToServer(user.dbName, customerObject);
            }}
          >
            <Text style={styles.txtBtnAdd}>ارسال به سرور</Text>
          </TouchableOpacity>
        </View>
      )}

      {showNotifySendToServer && (
        <ToastNotification
          type="check-circle"
          text1="توجه"
          text2="ارسال به سرور انجام شد"
        />
      )}
      {showErrorSendToServer && (
        <ToastNotification
          type="warning"
          text1="توجه"
          text2="خطا در ارسال به سرور"
        />
      )}

      {showNotifyTitle && (
        <ToastNotification
          type="warning"
          text1="توجه"
          text2="عنوان مشتری را وارد کنید"
        />
      )}

      {/* {showInsertOkNotify && (
        <ToastNotification
          type="check-circle"
          text1="توجه"
          text2="مشتری جدید ثبت شد"
        />
      )} */}
      {showInsertErrorNotify && (
        <ToastNotification
          type="close"
          text1="توجه"
          text2="خطا در ثبت مشتری جدید"
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    padding: 10,
    height: "100%",
  },
  btnAdd: {
    backgroundColor: colors.btn1,
    marginTop: 40,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
    flexDirection: "row-reverse",
  },
  txtBtnAdd: {
    color: "#0D1282",
    fontFamily: "Vazir",
    fontSize: 16,
  },
  header: {
    backgroundColor: "#454545",
    padding: 15,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  body: {
    backgroundColor: "#454545",
    padding: 10,
    marginTop: 5,
    flex: 1,
    width: "100%",

    borderRadius: 4,
  },
  bodyInserted: {
    backgroundColor: "#454545",
    justifyContent: "center",
    alignItems: "center",

    marginTop: 5,
    flex: 1,
    width: "100%",

    borderRadius: 4,
  },
  txtHeader: {
    fontFamily: "Vazir",
    color: "#ccc",
    fontSize: 14,
  },
  rowContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6, // اضافه کردن فاصله بین ردیف‌ها
  },
  halfWidth: {
    width: "48%", // تنظیم عرض نصف
  },

  modalContainer: {
    alignItems: "center",

    width: "100%",
    height: "100%",
    backgroundColor: "rgba(79,112,156,0.5)",
  },
  modal: {
    backgroundColor: "#FCE9F1",
    width: "70%",

    marginTop: "22%",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  headerModal: {
    fontFamily: "Vazir",
    fontSize: 14,

    marginTop: 10,
    marginBottom: 10,
    padding: 10,
    width: "95%",
    borderBottomWidth: 2,
  },
});

export default NewCustomer;
