import {
  ActionSheetIOS,
  ActivityIndicator,
  Button,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useReducer, useEffect, useRef, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

import colors from "../../config/colors";

import axios from "axios";
import { useNavigation } from "@react-navigation/native";
import { useurlContext } from "../../config/context/UrlContext";
import { Ionicons } from "@expo/vector-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import AppPicker from "../../components/AppPicker";
import { getStoresList } from "../../config/database/Stores_List";
const { width, height } = Dimensions.get("window");

const MojodiKala = () => {
  const { urlServer } = useurlContext();
  const navigation = useNavigation();

  const [listStore, setListStore] = useState([]);
  const [selectedStore, setSelectedStore] = useState({
    value: "",
    label: "",
  });
  // کامپوننت لودینگ
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );
  const handleChangeStores = (value, label) => {
    console.log("HandeleStores::::::::::::::::::::::::::::::::;;;;;;", value);
    console.log(
      "HandeleStores::::::::::::::::::::::::::::::::;;;;;;::::",
      label
    );
    setSelectedStore({ value: value, label: label });

    getMojodiKala(value);
  };

  const initialState = {
    loading: false,
    listMojodi: [],
    error: null,
  };
  const reducer = (state, action) => {
    switch (action.type) {
      case "GET_USERS_REQUEST":
        return {
          ...state,
          loading: true,
          error: null,
        };
      case "GET_USERS_SUCCESS":
        return {
          ...state,
          loading: false,
          listMojodi: action.payload,
        };
      case "GET_USERS_FAILURE":
        return {
          ...state,
          loading: false,
          error: action.payload,
        };
      default:
        return state;
    }
  };

  const [state, dispatch] = useReducer(reducer, initialState);
  const getStrore = async () => {
    console.log("start get stores");

    getStoresList((item) => {
      // console.log("****************************************");

      // console.log("==============================>", item[0].name_store);
      // console.log("==============================>", item[0].code_store);
      setSelectedStore({
        value: item[0].code_store,
        label: item[0].name_store,
      });
      const List1 = [];
      item.map((item) => {
        List1.push({
          value: item.code_store,
          label: item.name_store,
        });
      });
      setListStore(List1);
      getMojodiKala(List1[0].value);
    });

    console.log(listStore);
  };

  const getMojodiKala = async (codeStoreValue) => {
    try {
      dispatch({ type: "GET_USERS_REQUEST" });
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;

        console.log(
          urlServer +
            `Product/getMojodiKala?dbName=${db}&codeStore=${codeStoreValue}`
        );
        await axios
          .get(
            urlServer +
              `Product/getMojodiKala?dbName=${db}&codeStore=${codeStoreValue}`
          )
          .then((response) => {
            dispatch({ type: "GET_USERS_SUCCESS", payload: response.data });
            console.log(response.data);
          })
          .catch((error) => {
            dispatch({ type: "GET_USERS_FAILURE", payload: error });
          })
          .finally(() => {});
      }
    } catch (error) {
      dispatch({ type: "GET_USERS_FAILURE", payload: error });
    }
  };

  useEffect(() => {
    getStrore();
  }, []);
  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={{
          borderWidth: 1,
          borderColor: "#FF8400",

          paddingVertical: hp(1.283),
          paddingHorizontal: wp(2.5463),
          borderRadius: 5,
          marginBottom: hp(0.64),
        }}
        onPress={() => {
          console.log("****************************************");
          console.log("-------------------------------", selectedStore);

          navigation.navigate("KartexKala", {
            codeProductRout: item.code_product,
            codeStoreRout: selectedStore.value,
            nameStoreRout: selectedStore.label,
          });
        }}
      >
        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            width: "100%",
            marginTop: hp(2.5463),
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> کد کالا: </Text>
            <Text style={[styles.itemTextNumber]}>{item.code_product}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> کد انبار : </Text>
            <Text style={styles.itemTextNumber}>{item.code_Store}</Text>
          </View>
        </View>
        <Text style={styles.itemText}>عنوان کالا : {item.name_product}</Text>
        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            width: "100%",
            marginTop: hp(2.5463),
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> مانده تعدادی : </Text>
            <Text style={[styles.itemTextNumber]}>{item.madneQuantity}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> مانده مقداری : </Text>
            <Text style={styles.itemTextNumber}>{item.mandeMeghdar}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };
  return (
    <View style={styles.container}>
      {/* <Text style={{ color: "#fff" }}>{height}</Text>
      <Text style={{ color: "#fff" }}>{width}</Text>
      <Text style={{ color: "#fff" }}>hp:{(13 * 100) / height}</Text>
      <Text style={{ color: "#fff" }}>wp:{(13 * 100) / width}</Text>
      <Text style={{ color: "#fff" }}>{hp(4.6089)}</Text>
      <Text style={{ color: "#fff" }}>{wp(9.1666)}</Text> */}

      <View style={styles.header}>
        <Text style={styles.txtHeader}> موجودی کالا</Text>

        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 5, left: 10 }}
          onPress={() => navigation.goBack()}
        />

        <View
          style={{
            width: "100%",
            marginTop: 8,
            alignItems: "center",
            borderWidth: 1,
            borderRadius: 5,
            borderColor: "#ccc",
            paddingVertical: hp(1.283),
            paddingHorizontal: wp(2.5463),
          }}
        >
          <AppPicker
            icon="apps"
            items={listStore}
            placeholder="انبار را انتخاب کنید"
            selectedItem={selectedStore}
            onSelectedItem={(item) => {
              setSelectedStore(item);
              handleChangeStores(item.value, item.label);
            }}
            countCol={1}
            width={"100%"}
            style={styles.pickerStyle}
            editable={true}
          />
          <TouchableOpacity
            style={{
              backgroundColor: colors.btn,
              //paddingVertical: hp(1.0242),
              //paddingHorizontal: wp(2.037),
              borderRadius: 5,
              padding: 10,
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
            }}
            onPress={() => getMojodiKala(selectedStore.value)}
          >
            <Text
              style={{
                color: "#001",
                fontFamily: "Vazir",
                fontSize: wp(4),

                // height: hp(3.85),
              }}
            >
              نمایش گزارش
            </Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.body}>
        {state.loading ? (
          // <Text>Loading...</Text>
          <LoadingIndicator />
        ) : state.error ? (
          <Text style={{ color: "#FFF" }}>خطا در عملیات گزارش گیری</Text>
        ) : (
          <View>
            <FlatList data={state.listMojodi} renderItem={renderItem} />
          </View>
        )}
      </View>
    </View>
  );
};

export default MojodiKala;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,

    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.54563),
    height: "100%",
  },
  header: {
    backgroundColor: "#454545",
    paddingVertical: hp(2.2255),
    paddingHorizontal: wp(4.074),
    height: hp(25),
    width: "100%",
    alignItems: "center",
    borderRadius: 4,
  },
  txtHeader: {
    color: "#fff",
    height: hp(3.85),
    fontWeight: "500",
    fontSize: wp(3.8194),
    fontFamily: "Vazir",
  },
  labelHeader: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: wp(3.0556),
    marginLeft: wp(1.2731),
  },
  body: {
    width: "100%",
    height: height - 200,
    marginTop: hp(1.283),
    backgroundColor: "#454545",
    borderRadius: 5,
  },
  input: {
    paddingRight: wp(2.5463),
    fontSize: wp(3.0556),

    textAlign: "right",
    backgroundColor: "#ccc",
    borderRadius: 5,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    color: colors.ligth,
  },
  loadingText: {
    marginTop: hp(1.283),
    color: colors.ligth,
    fontFamily: "Vazir",
    fontSize: wp(4.074),
  },
  itemHeaderTextTitle: {
    color: "#fff",
    fontFamily: "Vazir",
    fontSize: wp(3.3101),
  },
  itemText: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: wp(3.3101),
  },
  itemTextNumber: {
    color: "#FFE7A0",
    fontFamily: "Yekan",
  },
});
