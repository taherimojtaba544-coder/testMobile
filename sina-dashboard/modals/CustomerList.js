import {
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
import React, { useEffect, useReducer, useState } from "react";

import { useNavigation } from "@react-navigation/native";

import colors from "../config/colors";

import {
  Feather,
  FontAwesome,
  MaterialIcons,
  Octicons,
  AntDesign,
} from "@expo/vector-icons";

import { Modal } from "react-native";
import ToastNotification from "../config/ToastNotification";
import {
  createTableCustomer,
  deleteAllCustomer,
  dropCustomer,
  getCustomers,
  insertCustomer,
} from "../config/localDatabase";
import AsyncStorage from "@react-native-async-storage/async-storage";

import axios from "axios";
import { useurlContext } from "../config/context/UrlContext";
import { getCustomersTour } from "../config/database/CustomersRout";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const CustomerList = (props) => {
  //console.log("Customer LIsttttt", props);
  const { urlServer } = useurlContext();
  const navigation = useNavigation();
  closeModal = (bool) => {
    props.changeModalVisible(bool);
  };
  const [showAnimation, setShowANimation] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [showModalFilter, setShowModalFilter] = useState(false);
  const [showModalSort, setShowModalSort] = useState(false);
  const [placeHolderText, setPlaceHolderText] = useState({
    index: 1,
    textHolder: "جستجو بر اساس عنوان حساب",
  });
  const handleFocus = () => {
    setIsFocused(true);
    console.log("handleFocus", isFocused);
  };
  const handleBlur = () => {
    setIsFocused(false);
    console.log("handleBlur", isFocused);
  };
  const inputStyle = {
    ...styles.input,
    borderWidth: isFocused ? 2 : 0,
    backgroundColor: isFocused ? "#F2EAD3" : "#DFD7BF",
    borderColor: isFocused ? "#B9EDDD" : "red",
    color: isFocused ? "blue" : "black",
  };

  const [searchText, setSearchText] = useState("");

  const initialState = {
    loading: false,
    dataItem: [],
    filteredData: [],

    error: null,
  };
  const reducer = (state, action) => {
    switch (action.type) {
      case "GET_DATA":
        return {
          ...state,
          loading: true,
          error: null,
        };
      case "GET_DATA_SUCCESS":
        return {
          ...state,
          loading: false,
          dataItem: action.payload,
          filteredData: action.payload,
        };
      case "GET_DATA_FAILURE":
        return {
          ...state,
          loading: false,
          error: action.payload,
        };
      case "filterData":
        return {
          ...state,
          filteredData: action.payload,
        };
      case "clearFilter":
        return {
          ...state,
          filteredData: action.payload,
        };
      case "sortData":
        return {
          ...state,
          filteredData: action.payload,
        };

      default:
        return state;
    }
  };
  const [state, dispatch] = useReducer(reducer, initialState);
  const clearSearch = () => {
    setSearchText("");
    dispatch({ type: "clearFilter", payload: state.dataItem });
  };

  const sortData = (index) => {
    let sortList = [];

    if (index == 1)
      sortList = state.filteredData.sort((a, b) =>
        a.title > b.title ? 1 : -1
      );
    else if (index == 2)
      sortList = state.filteredData.sort((a, b) =>
        b.title > a.title ? 1 : -1
      );
    else if (index == 3)
      sortList = state.filteredData.sort((a, b) =>
        a.codeTafzil > b.codeTafzil ? 1 : -1
      );
    else if (index == 4)
      sortList = state.filteredData.sort((a, b) =>
        b.codeTafzil > a.codeTafzil ? 1 : -1
      );
    dispatch({ type: "sortData", payload: sortList });
    console.log(
      "**************************************************************************************"
    );
    // console.log("sort list", sortList);
  };

  const handleSearch = (text) => {
    console.log("-----------------------------:::", text);
    if (text) {
      setSearchText(text);
      let filterData = [];
      if (placeHolderText.index == 1)
        filterData = state.dataItem.filter(
          (dataItem) => dataItem.title && dataItem.title.includes(text)
        );
      else if (placeHolderText.index == 2)
        filterData = state.dataItem.filter(
          (dataItem) =>
            dataItem.codeTafzil && dataItem.codeTafzil.includes(text)
        );
      else if (placeHolderText.index == 3)
        filterData = state.dataItem.filter(
          (dataItem) => dataItem.address && dataItem.address.includes(text)
        );
      dispatch({ type: "filterData", payload: filterData });
      // console.log("filterData::::", state.filteredData);
      //console.log(filterData);
    } else {
      dispatch({ type: "clearFilter", payload: state.dataItem });
    }
    setSearchText(text);
  };
  const btnViewHandler = (index) => {
    if (index == 1)
      setPlaceHolderText({ index: 1, textHolder: "جستجو براساس عنوان حساب" });
    else if (index == 2)
      setPlaceHolderText({ index: 2, textHolder: "جستجو براساس کد حساب" });
    else if (index == 3)
      setPlaceHolderText({ index: 3, textHolder: "جستجو براساس آدرس " });

    console.log("index::::", index);
  };
  const ModalSort = () => {
    return (
      <Modal
        animationType={"fade"}
        transparent={true}
        visible={showModalSort}
        onRequestClose={() => {
          console.log("Modal has been closed.");
        }}
        style={{ justifyContent: "center", flex: 1 }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modal1}>
            <View style={styles.headerModal}>
              <Text>لطفا نوع مرتب سازی را انتخاب کنید</Text>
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
                  onPress={() => setShowModalSort(false)}
                />
              </View>
            </View>
            <View style={styles.viewBtnModalSort}>
              <TouchableOpacity
                style={[styles.btnModalSort, { flexDirection: "row-reverse" }]}
              >
                <Text style={styles.txtModal}>عنوان حساب</Text>
              </TouchableOpacity>
              <Feather
                name="arrow-down-circle"
                size={32}
                color="#000"
                style={styles.btnUpDown}
                onPress={() => {
                  sortData(1);
                  setShowModalSort(false);
                }}
              />
              <Feather
                name="arrow-up-circle"
                size={32}
                color="#000"
                style={styles.btnUpDown}
                onPress={() => {
                  sortData(2);
                  setShowModalSort(false);
                }}
              />
            </View>
            <View style={styles.viewBtnModalSort}>
              <TouchableOpacity
                style={[
                  styles.btnModalSort,
                  { marginBottom: 10, flexDirection: "row-reverse" },
                ]}
              >
                <Text style={styles.txtModal}>کد حساب</Text>
              </TouchableOpacity>
              <Feather
                name="arrow-down-circle"
                size={32}
                color="#000"
                style={[styles.btnUpDown, { marginBottom: 10 }]}
                onPress={() => {
                  sortData(3);
                  setShowModalSort(false);
                }}
              />
              <Feather
                name="arrow-up-circle"
                size={32}
                color="#000"
                style={[styles.btnUpDown, { marginBottom: 10 }]}
                onPress={() => {
                  sortData(4);
                  setShowModalSort(false);
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const ModalFilter = () => {
    return (
      <Modal
        animationType={"fade"}
        transparent={true}
        visible={showModalFilter}
        onRequestClose={() => {
          console.log("Modal has been closed.");
        }}
        style={{ justifyContent: "center", flex: 1 }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modal1}>
            <View style={styles.headerModal}>
              <Text>لطفا عنوان جستجو را انتخاب کنید</Text>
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
                  onPress={() => setShowModalFilter(false)}
                />
              </View>
            </View>
            <TouchableOpacity
              style={[styles.btnModal]}
              onPress={() => {
                btnViewHandler(1);
                setShowModalFilter(false);
              }}
            >
              <Text style={styles.txtModal}>عنوان حساب</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnModal}
              onPress={() => {
                btnViewHandler(2);
                setShowModalFilter(false);
              }}
            >
              <Text style={styles.txtModal}>کد حساب</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnModal, { marginBottom: 10 }]}
              onPress={() => {
                btnViewHandler(3);
                setShowModalFilter(false);
              }}
            >
              <Text style={styles.txtModal}>آدرس</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };
  const selectCustomer = (item) => {
    console.log("**************************");
    // console.log("press SelectCustomer", item);

    props.getCodeTafzil(item);
    closeModal(false);
  };
  const InsertCustomersFromServer = async () => {
    dropCustomer();
    createTableCustomer();
    console.log("press InsertCustomersFromServer1");
    try {
      dispatch({ type: "GET_DATA" });
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log(db);
        let userCode = object.code;
        console.log(
          urlServer + `Invoice/getCustomers?dbName=${db}&userCode=${userCode}`
        );
        await axios
          .get(
            urlServer + `Invoice/getCustomers?dbName=${db}&userCode=${userCode}`
          )
          .then((response) => {
            dispatch({ type: "GET_DATA_SUCCESS", payload: response.data });
            // console.log(response.data);
            response.data.map((item) => {
              insertCustomer(
                item.codeTafzil,
                item.title,
                item.address,
                item.tel,
                item.codeTabaghe,
                item.nameTabaghe
              );
            });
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
  const getCustomersList = () => {
    console.log("getCustomersList");
    try {
      dispatch({ type: "GET_DATA" });
      if (props.listType == "All")
        getCustomers((items) =>
          dispatch({ type: "GET_DATA_SUCCESS", payload: items })
        );
      else if (props.listType == "masir")
        getCustomersTour((items) =>
          dispatch({ type: "GET_DATA_SUCCESS", payload: items })
        );
    } catch (error) {
      dispatch({ type: "GET_DATA_FAILURE", payload: error });
    }
    console.log("EndgetCustomersList");
  };
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );
  useEffect(() => {
    getCustomersList();
  }, []);
  const renderItem = ({ item, index }) => {
    return (
      <View>
        <TouchableOpacity
          style={{
            borderColor: "#B9EDDD",
            backgroundColor: "#8BACAA",
            borderWidth: 1,
            elevation: 10,
            marginBottom: 10,
            borderRadius: 6,
            padding: 5,
          }}
          onPress={() => selectCustomer(item)}
        >
          <View style={styles.filed}>
            <Text
              style={{
                fontFamily: "Yekan",
                fontSize: 12,
                width: 80,
                textAlign: "left",
                paddingLeft: 5,
              }}
            >
              ردیف : {index + 1}
            </Text>
          </View>
          <View style={styles.filed}>
            <Text
              style={{
                fontFamily: "Vazir",
                fontSize: 12,
                width: 80,
                textAlign: "left",
                paddingLeft: 5,
              }}
            >
              کد مشتری :
            </Text>
            <Text style={{ fontFamily: "Yekan", fontSize: 12 }}>
              {item.codeTafzil}
            </Text>
          </View>
          <View style={styles.filed}>
            <Text
              style={{
                fontFamily: "Vazir",
                fontSize: 12,
                width: 80,
                textAlign: "left",
                paddingLeft: 5,
              }}
            >
              عنوان مشتری :
            </Text>
            <Text
              style={{ fontFamily: "Vazir", fontSize: 12, flex: 1 }}
              numberOfLines={3}
            >
              {item.title}
            </Text>
          </View>
          <View style={styles.filed}>
            <Text
              style={{
                fontFamily: "Vazir",
                fontSize: 12,
                width: 80,
                textAlign: "left",
                paddingLeft: 5,
              }}
            >
              آدرس :
            </Text>
            <Text
              style={{ fontFamily: "Vazir", fontSize: 12, flex: 1 }}
              numberOfLines={3}
            >
              {item.address}
            </Text>
          </View>
          <View style={styles.filed}>
            <Text
              style={{
                fontFamily: "Vazir",
                fontSize: 12,
                width: 80,
                textAlign: "left",
                paddingLeft: 5,
              }}
            >
              شماره تماس :
            </Text>
            <Text style={{ fontFamily: "Yekan", fontSize: 12 }}>
              {item.tel}
            </Text>
          </View>
          <View style={styles.filed}>
            <Text
              style={{
                fontFamily: "Vazir",
                fontSize: 12,
                width: 80,
                textAlign: "left",
                paddingLeft: 5,
              }}
            >
              گروه مشتری :
            </Text>
            <Text style={{ fontFamily: "Yekan", fontSize: 12 }}>
              {item.nameTabaghe}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };
  const Notefi = () => {
    return (
      <ToastNotification
        type="warning"
        text1="توجه"
        text2="این کد حساب گردش ندارد"
      />
    );
  };
  // اگر داده‌ها خالی باشند

  return (
    <View style={styles.container}>
      {/* {showAnimation && <Notefi />} */}

      <View style={styles.modal}>
        <ModalFilter />
        <ModalSort />
        <View style={styles.headerView}>
          <Text style={{ fontFamily: "Vazir", color: "#FFD95A" }}>
            جستجو مشتری
          </Text>
          {/* قسمت جستجو */}
          <View
            style={{
              flexDirection: "row-reverse",
              paddingRight: 5,
              paddingLeft: 5,
              marginTop: 15,
              // width: "100%",
            }}
          >
            <View
              style={{
                flexDirection: "row-reverse",
                position: "relative",
                alignItems: "center",

                width: "75%",
              }}
            >
              <Octicons
                name="search"
                size={24}
                color="#898121"
                style={{ position: "absolute", top: 8, left: 6, zIndex: 10 }}
              />
              {searchText ? (
                <Octicons
                  name="x"
                  size={24}
                  color="#898121"
                  style={{
                    position: "absolute",
                    top: 8,
                    right: 8,
                    zIndex: 10,
                  }}
                  onPress={() => clearSearch()}
                />
              ) : null}
              <TextInput
                style={inputStyle}
                placeholder={placeHolderText.textHolder}
                placeholderTextColor={colors.primary}
                value={searchText}
                onChangeText={handleSearch}
                onFocus={handleFocus}
                onBlur={handleBlur}
              />
            </View>
            <AntDesign
              name="filter"
              size={24}
              color="#DFD7BF"
              style={{ padding: 8 }}
              onPress={() => {
                setShowModalFilter(true);
              }}
            />
            <MaterialIcons
              name="sort"
              size={24}
              color="#DFD7BF"
              style={{ padding: 8 }}
              onPress={() => {
                setShowModalSort(true);
              }}
            />
          </View>
        </View>
        {/* -------------------------------------------- */}
        <View style={styles.bodyView}>
          {state.loading ? (
            // <Text>Loading...</Text>
            <LoadingIndicator />
          ) : state.error ? (
            <Text style={{ color: "#FFF" }}>خطا در عملیات گزارش گیری</Text>
          ) : (
            <FlatList
              data={state.filteredData}
              renderItem={renderItem}
              keyExtractor={(item) => item.codeTafzil}
              style={{ marginBottom: 10 }}
            />
          )}
        </View>
        <View style={styles.footerView}></View>
        <View
          style={{
            position: "absolute",
            left: 10,
            top: 10,
          }}
        >
          <AntDesign
            name="close"
            size={24}
            color="yellow"
            onPress={() => closeModal(false)}
          />
        </View>
      </View>

      {showAnimation && <Notefi />}
    </View>
  );
};

export default CustomerList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(79,112,156,0.5)",
    position: "relative",
  },
  modal: {
    height: "90%",
    width: "90%",
    padding: 10,
    backgroundColor: "#577D86",
    borderRadius: 10,
    marginTop: 50,
    alignItems: "center",
  },
  headerView: {
    alignItems: "center",
    height: 100,
  },
  bodyView: { flex: 1 },
  footerView: {
    justifyContent: "center",

    alignItems: "center",
    //borderTopWidth: 1,
    // borderTopColor: "#F29727",
  },
  filed: {
    flexDirection: "row-reverse",
  },
  btnReresh: {
    backgroundColor: "#F29727",
    borderRadius: 10,
    padding: 10,
    flexDirection: "row-reverse",
  },
  textRefresh: {
    fontFamily: "Vazir",
    color: "#1A120B",
    fontSize: 12,
    marginRight: 10,
  },
  inputView: {
    width: "100%",
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 7,
    flexDirection: "row",
    borderColor: "#9BA4B5",
    borderWidth: 1,
    marginTop: 15,
    marginBottom: 15,
  },
  input: {
    width: "100%",
    padding: 5,
    paddingRight: 32,
    fontSize: 12,
    textAlign: "right",
    color: colors.black,
    backgroundColor: "#DFD7BF",
    borderRadius: 8,
    marginBottom: 15,
    fontFamily: "Vazir",
  },
  btnModal: {
    width: "90%",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    backgroundColor: "#F29727",
    marginTop: 10,
    borderRadius: 10,
  },
  btnModalSort: {
    width: "50%",
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    backgroundColor: "#F29727",
    marginTop: 10,
    marginRight: 5,
    borderRadius: 10,
  },
  btnUpDown: {
    padding: 10,
    marginTop: 10,
    marginRight: 3,
    borderRadius: 10,
    backgroundColor: "#F29727",
  },
  txtModal: {
    fontFamily: "Vazir",
  },
  viewBtnModalSort: {
    flexDirection: "row-reverse",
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
  modalContainer: {
    alignItems: "center",

    width: "100%",
    height: "100%",
    backgroundColor: "rgba(79,112,156,0.5)",
  },
  modal1: {
    backgroundColor: "#FCE9F1",
    width: "70%",

    marginTop: "22%",
    borderRadius: 5,
    alignItems: "center",
    justifyContent: "center",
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
});
