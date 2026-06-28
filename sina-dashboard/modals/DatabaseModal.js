import {
  Button,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";

import axios from "axios";
import Toast from "react-native-toast-message";
import { RadioButton } from "react-native-paper";
import AsyncStorage from "@react-native-async-storage/async-storage";
import ToastNotification from "../config/ToastNotification";
import { useurlContext } from "../config/context/UrlContext";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
const DatabaseModal = (props) => {
  const { urlServer } = useurlContext();
  const [showAnimation, setShowANimation] = useState(false);
  const [dataItem, setData] = useState([]);
  const [selectedItem, setSelectedItem] = useState([
    {
      databaseName: "",
      name_fa: "",
      activeDb: false,
      UserCode: 0,
    },
  ]);

  const getDbName = async () => {
    try {
      console.log(urlServer + `User/getDatabaseLists?user=${props.userCode}`);
      const { data } = await axios.get(
        urlServer + `User/getDatabaseLists?user=${props.userCode}`
      );
      setData(data);
      setSelectedItem([
        {
          databaseName: props.databaseDefault,
          name_fa: "",
          activeDb: true,
          UserCode: props.userCode,
        },
      ]);
      console.log(props.databaseDefault);
      console.log("//////////////////////", data);
    } catch (error) {
      console.log(error);
    }
  };
  useEffect(() => {
    console.log("-----------------------------------------------");
    console.log(props.userCode);
    getDbName();
  }, []);

  closeModal = (bool) => {
    props.changeModalVisible(bool);
  };
  const handleUpdate = async () => {
    console.log(urlServer + `User/updateActiveDb`);
    try {
      console.log(urlServer + "User/updateActiveDb");
      const response = await axios.put(
        urlServer + "User/updateActiveDb",
        selectedItem[0]
      );
      console.log("Update successful!");
      console.log("response.data::", response.data);

      //-----------------------------------------------------------------------------------
      console.log(
        "//////////////////////////////////////////////////////////////////"
      );
      console.log("selectedItem[0]:", selectedItem[0]);
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        object.dbName = selectedItem[0].databaseName;
        object.nameFa = response.data.name_fa;
        console.log("object.dbName:", object.dbName);
        console.log("object.nameFa:", object.nameFa);
        console.log("@userInfoTemp:", object);
        AsyncStorage.setItem("@userInfoTemp", JSON.stringify(object));
      }

      const passLocal = await AsyncStorage.getItem("@PassWord");
      const UserLocal = await AsyncStorage.getItem("@UserName");
      console.log(
        urlServer + `User/getUser?user=${UserLocal}&pass=${passLocal}`
      );
      const { dataLogin } = await axios.get(
        urlServer + `User/getUser?user=${UserLocal}&pass=${passLocal}`
      );
      console.log("dataLogin:", dataLogin);

      console.log(
        "//////////////////////////////////////////////////////////////////"
      );
      //-------------------------------------------------------------------------------------
      // Toast.show({
      //   position: "top",
      //   text1: "توجه",
      //   text2: "سال مالی تغییر یافت",
      //   visibilityTime: 3000,
      //   autoHide: true,
      //   topOffset: 30,
      //   bottomOffset: 40,
      //   onShow: () => {},
      //   onHide: () => {
      //     //closeModal(false);
      //   },
      // });
      setShowANimation(true);
      setTimeout(() => {
        setShowANimation(false);
        setTimeout(() => {
          closeModal(false);
        }, 500);
      }, 800);

      //   closeModal(false);
    } catch (error) {
      console.error("Update failed!");
      console.error(error);
    }
  };

  const handleOptionChange = (option) => {
    console.log("Option:", option);
    setSelectedItem([
      {
        databaseName: option,
        name_fa: "",
        activeDb: true,
        UserCode: props.userCode,
      },
    ]);
  };
  const renderItem = ({ item }) => {
    return (
      <View style={styles.radioButtonContainer}>
        <RadioButton.Item
          label={item.name_fa}
          labelVariant="bodyMedium"
          value={item.databaseName}
          onPress={() => handleOptionChange(item.databaseName)}
          status={
            selectedItem[0].databaseName === item.databaseName
              ? "checked"
              : "unchecked"
          }
        />
      </View>
    );
  };
  return (
    <View style={styles.modal}>
      {showAnimation && (
        <ToastNotification
          type="info"
          text1="توجه"
          text2="سال مالی تغییر یافت"
        />
      )}
      <Toast />
      <View
        style={{
          width: "70%",

          backgroundColor: "#FCE9F1",
          borderRadius: 10,
          padding: 10,
        }}
      >
        <View
          style={{
            width: "100%",
            alignItems: "center",
            marginBottom: 15,
            backgroundColor: "#D8C4B6",
            borderRadius: 10,
          }}
        >
          <Text
            style={{
              fontFamily: "Vazir",
              fontSize: hp(1.94),
              color: "#213555",
              fontWeight: "600",
            }}
          >
            انتخاب سال مالی
          </Text>
        </View>

        <Text>نام کاربر : {props.userCode}</Text>

        <View
          style={{
            borderWidth: 1,
            borderColor: "#4F709C",
            borderRadius: 10,
            marginTop: 10,
          }}
        >
          <FlatList
            data={dataItem}
            renderItem={renderItem}
            keyExtractor={(item) => item.databaseName}
          />
        </View>
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-around",
            padding: 10,
          }}
        >
          <TouchableOpacity
            style={{
              width: wp(25.4634),
              height: hp(4),
              borderRadius: 4,
              //   borderColor: "#4F709C",
              //   borderWidth: 1,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#1D267D",
            }}
            onPress={() => closeModal(false)}
          >
            <Text style={{ fontFamily: "Vazir", color: "#F3DEBA" }}>
              انصراف
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={{
              width: wp(25.4634),
              height: hp(4),
              borderRadius: 4,
              //   borderColor: "#4F709C",
              //   borderWidth: 1,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#245953",
            }}
            onPress={() => handleUpdate()}
          >
            <Text style={{ fontFamily: "Vazir", color: "#F3DEBA" }}>تایید</Text>
          </TouchableOpacity>
        </View>

        <Text>Selected Option: {selectedItem[0].databaseName}</Text>
      </View>
    </View>
  );
};

export default DatabaseModal;

const styles = StyleSheet.create({
  modal: {
    //backgroundColor: "rgba(238, 226, 222,0.6)",
    backgroundColor: "rgba(79,112,156,0.6)",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  radioButtonContainer: {
    alignItems: "flex-end",
    marginBottom: 1,
  },
});
