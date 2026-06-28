import {
  ActivityIndicator,
  Dimensions,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  FlatList,
} from "react-native";
import React, { useEffect, useReducer, useState } from "react";

import colors from "../../config/colors";
import ProductsListModal from "../../modals/ProductsListModal";
import { Ionicons, AntDesign } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import axios from "axios";

import { useurlContext } from "../../config/context/UrlContext";

const height = Dimensions.get("window").height;
const width = Dimensions.get("window").width;
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import AppPicker from "../../components/AppPicker";
import { getStoresList } from "../../config/database/Stores_List";
const KartexKala = ({ route, navigation }) => {
  const { urlServer } = useurlContext();
  console.log("asdasdasdasd");
  const { codeProductRout, codeStoreRout, nameStoreRout } = route.params;
  console.log(codeProductRout);
  console.log(route.params);
  console.log("codeProductRout.toString()", codeProductRout.toString());

  const [codeProduct, setCodeProduct] = useState(codeProductRout.toString());
  const [showProductsModal, setShowProductsModal] = useState(false);

  const [listStore, setListStore] = useState([]);
  const [selectedStore, setSelectedStore] = useState({
    value: codeStoreRout.toString() || "",
    label: nameStoreRout || "",
  });

  const initialState = {
    loading: false,
    kartexList: [],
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
          kartexList: action.payload,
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

  const handleChangeStores = (value, label) => {
    console.log("HandeleStores::::::::::::::::::::::::::::::::;;;;;;", value);
    console.log(
      "HandeleStores::::::::::::::::::::::::::::::::;;;;;;::::",
      label
    );
    setSelectedStore({ value: value, label: label });
  };

  const getStrore = async () => {
    console.log("start get stores");

    getStoresList((item) => {
      // console.log("****************************************");

      // console.log("==============================>", item[0].name_store);
      // console.log("==============================>", item[0].code_store);
      // setSelectedStore({
      //   value: item[0].code_store,
      //   label: item[0].name_store,
      // });
      const List1 = [];
      item.map((item) => {
        List1.push({
          value: item.code_store,
          label: item.name_store,
        });
      });
      setListStore(List1);
    });

    console.log(listStore);
  };
  const GetKartextList = async () => {
    try {
      dispatch({ type: "GET_USERS_REQUEST" });
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;

        console.log(
          urlServer +
            `Product/getKartex?dbName=${db}&codeProduct=${codeProduct}&codeStore=${selectedStore.value}`
        );
        await axios
          .get(
            urlServer +
              `Product/getKartex?dbName=${db}&codeProduct=${codeProduct}&codeStore=${selectedStore.value}`
          )
          .then((response) => {
            dispatch({ type: "GET_USERS_SUCCESS", payload: response.data });
            console.log(response.data);
          })
          .catch((error) => {
            console.log(error);
            dispatch({ type: "GET_USERS_FAILURE", payload: error });
          })
          .finally(() => {});
      }
    } catch (error) {
      dispatch({ type: "GET_USERS_FAILURE", payload: error });
    }
  };

  const goToListProduct = (bool) => {
    setShowProductsModal(bool);
  };

  const handleChangeTextProduct = (inputText) => {
    setCodeProduct(inputText);
  };

  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.black} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );
  useEffect(() => {
    getStrore();
  }, []);
  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          borderWidth: 1,
          borderColor: "#FF8400",
          padding: 10,
          borderRadius: 5,
          marginBottom: 5,
        }}
      >
        <View style={styles.itemRow}>
          <View style={styles.itemContainer}>
            <Text style={styles.itemHeaderTextTitle}>ردیف :</Text>
            <Text style={styles.itemTextNumber}>{item.radif}</Text>
          </View>

          <View style={styles.itemContainer}>
            <Text style={styles.itemHeaderTextTitle}>تاریخ :</Text>
            <Text style={styles.itemTextNumber}>{item.date_Insert}</Text>
          </View>
        </View>

        <View style={styles.itemRow}>
          <View style={styles.itemContainer}>
            <Text style={styles.itemHeaderTextTitle}> نوع سند :</Text>
            <Text style={styles.itemText}>{item.noe_Sanad}</Text>
          </View>

          <View style={styles.itemContainer}>
            <Text style={styles.itemHeaderTextTitle}> شماره سند :</Text>
            <Text style={styles.itemTextNumber}>{item.num_a}</Text>
          </View>
        </View>

        <View style={styles.itemContainer}>
          <Text style={styles.itemHeaderTextTitle}>عنوان حساب :</Text>
          <Text style={styles.itemText}>{item.title}</Text>
        </View>

        <View style={styles.tedMegContainer}>
          <View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text
                style={[
                  styles.itemHeaderTextTitle,
                  { width: 90, textAlign: "left" },
                ]}
              >
                وارده تعدادی :{" "}
              </Text>
              <Text style={styles.itemTextNumber}>{item.ted_varede}</Text>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text
                style={[
                  styles.itemHeaderTextTitle,
                  { width: 90, textAlign: "left" },
                ]}
              >
                صادره تعدادی :
              </Text>
              <Text style={styles.itemTextNumber}>{item.ted_sadere}</Text>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text
                style={[
                  styles.itemHeaderTextTitle,
                  { width: 90, textAlign: "left" },
                ]}
              >
                مانده تعدادی :
              </Text>
              <Text style={styles.itemTextNumber}>{item.ted_mande_n}</Text>
            </View>
          </View>
          <View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text
                style={[
                  styles.itemHeaderTextTitle,
                  { width: 90, textAlign: "left" },
                ]}
              >
                وارده مقداری :
              </Text>
              <Text style={styles.itemTextNumber}>{item.meg_varede}</Text>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text
                style={[
                  styles.itemHeaderTextTitle,
                  { width: 90, textAlign: "left" },
                ]}
              >
                صادره مقداری :
              </Text>
              <Text style={styles.itemTextNumber}>{item.meg_sadere}</Text>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text
                style={[
                  styles.itemHeaderTextTitle,
                  { width: 90, textAlign: "left" },
                ]}
              >
                مانده مقداری :
              </Text>
              <Text style={styles.itemTextNumber}>{item.meg_Mande_n}</Text>
            </View>
          </View>
        </View>
      </View>
    );
  };
  return (
    <View style={styles.container}>
      <Modal
        transparent={true}
        animationType="fade"
        visible={showProductsModal}
      >
        <ProductsListModal
          changeModalVisible={goToListProduct}
          getCodeProduct={handleChangeTextProduct}
        />
      </Modal>
      <View style={styles.header}>
        <Text style={styles.txtHeader}>گزارش کارتکس کالا</Text>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 5, left: 10 }}
          onPress={() => navigation.goBack()}
        />
        <AntDesign
          name="home"
          size={hp(4)}
          color="#DFD7BF"
          style={{ position: "absolute", top: hp(0.64), right: wp(2.83) }}
          onPress={() => navigation.navigate("Drawer")}
        />
        <View
          style={{
            width: "100%",
            alignItems: "center",
            borderWidth: 1,
            borderRadius: 5,
            borderColor: "#ccc",
            padding: 10,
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

          <View
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              width: "100%",
            }}
          >
            <TextInput
              keyboardType="numeric"
              style={[
                styles.input,
                {
                  marginLeft: 10,
                  marginBottom: 5,
                  width: width - 200,
                  marginLeft: 5,
                },
              ]}
              onChangeText={handleChangeTextProduct}
              placeholder=" کد کالا را وارد کنید"
              value={codeProduct}
            />
            <TouchableOpacity
              style={{
                backgroundColor: colors.secondry,
                padding: 8,
                borderRadius: 5,
                flexDirection: "row-reverse",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 5,
                //width: 70,
                flex: 1,
              }}
              onPress={() => {
                setShowProductsModal(!showProductsModal);
              }}
            >
              <Text
                style={{
                  color: "#001",
                  fontFamily: "Vazir",
                  fontSize: 13,
                }}
              >
                انتخاب کالا
              </Text>
              {/* <MaterialCommunityIcons
                name="file-find-outline"
                size={24}
                color="white"
              /> */}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={{
              backgroundColor: colors.btn,
              padding: 8,
              borderRadius: 5,
              flexDirection: "row-reverse",
              justifyContent: "center",
              alignItems: "center",
              width: "100%",
            }}
            onPress={() => {
              GetKartextList();
            }}
          >
            <Text
              style={{
                color: "#001",
                fontFamily: "Vazir",
                fontSize: 13,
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
          <Text style={{ color: "#fff" }}>خطا در عملیات گزارش گیری</Text>
        ) : (
          <View>
            <FlatList data={state.kartexList} renderItem={renderItem} />
          </View>
        )}
      </View>
    </View>
  );
};

export default KartexKala;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 10,
    height: "100%",
  },
  header: {
    backgroundColor: "#454545",
    padding: 15,
    height: 235,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  txtHeader: {
    color: "#fff",
    height: 30,
    fontWeight: "500",
    fontSize: 15,
    fontFamily: "Vazir",
  },
  labelHeader: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: 12,
    marginLeft: 5,
  },
  input: {
    paddingRight: 10,
    fontSize: 12,
    textAlign: "right",
    backgroundColor: "#ccc",
    borderRadius: 5,
  },
  body: {
    width: "100%",
    height: height - 200,
    marginTop: 10,
    backgroundColor: "#454545",
    borderRadius: 5,
  },
  itemHeaderTextTitle: {
    color: "#fff",
    fontFamily: "Vazir",
    fontSize: 13,
  },
  itemText: {
    color: "#ccc",
    fontFamily: "Vazir",
  },
  itemTextNumber: {
    color: "#FFE7A0",
    fontFamily: "Yekan",
  },

  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    color: colors.ligth,
  },
  loadingText: {
    marginTop: 10,
    color: colors.ligth,
    fontFamily: "Vazir",
    fontSize: 16,
  },
  itemContainer: {
    flexDirection: "row-reverse",
  },
  itemRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  tedMegContainer: {
    flexDirection: "row-reverse",
    justifyContent: "space-around",
    marginTop: 10,
    paddingVertical: 15,
    backgroundColor: "#4D4D4D",
    borderRadius: 15,
  },
});
