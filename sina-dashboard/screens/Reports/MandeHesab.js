import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableHighlight,
  FlatList,
  Modal,
  Button,
  ActivityIndicator,
  Switch,
} from "react-native";
import React, { useEffect, useReducer, useState } from "react";

import axios from "axios";

import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  Octicons,
  MaterialCommunityIcons,
  AntDesign,
  MaterialIcons,
  Feather,
  Ionicons,
} from "@expo/vector-icons";

import colors from "../../config/colors";

import { TouchableOpacity } from "react-native";
import { useurlContext } from "../../config/context/UrlContext";
import * as Animatable from "react-native-animatable";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const MandeHesab = ({ navigation }) => {
  const { urlServer } = useurlContext();
  const [isFocused, setIsFocused] = useState(false);
  const [showModalFilter, setShowModalFilter] = useState(false);
  const [showModalSort, setShowModalSort] = useState(false);
  const [placeHolderText, setPlaceHolderText] = useState({
    index: 1,
    textHolder: "جستجو بر اساس عنوان حساب",
  });

  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );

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
    borderColor: isFocused ? "gray" : "red",
    color: isFocused ? "blue" : "black",
  };
  const [searchText, setSearchText] = useState("");
  const clearSearch = () => {
    setSearchText("");
    dispatch({ type: "clearFilter", payload: state.listMande });
  };
  const sortData = (index) => {
    let sortList = [];

    if (index == 1)
      sortList = state.filterListMande.sort((a, b) =>
        a.title > b.title ? 1 : -1
      );
    else if (index == 2)
      sortList = state.filterListMande.sort((a, b) =>
        b.title > a.title ? 1 : -1
      );
    else if (index == 3)
      sortList = state.filterListMande.sort((a, b) =>
        a.codeTafzil > b.codeTafzil ? 1 : -1
      );
    else if (index == 4)
      sortList = state.filterListMande.sort((a, b) =>
        b.codeTafzil > a.codeTafzil ? 1 : -1
      );
    else if (index == 5)
      sortList = state.filterListMande.sort((a, b) =>
        a.mande > b.mande ? 1 : -1
      );
    else if (index == 6)
      sortList = state.filterListMande.sort((a, b) =>
        b.mande > a.mande ? 1 : -1
      );

    dispatch({ type: "sortData", payload: sortList });
    console.log(
      "**************************************************************************************"
    );
    console.log("sort list", sortList);
  };

  const handleSearch = (text, swBtn) => {
    console.log(swBtn);
    console.log(text);
    console.log("-----------------------------:::", text);
    if (text) {
      setSearchText(text);
      let filterData = [];
      if (placeHolderText.index == 1) {
        console.log("mande hesab filter 1");
        filterData = state.listMande.filter(
          (dataItem) => dataItem.title && dataItem.title.includes(text)
        );
      } else if (placeHolderText.index == 2) {
        console.log("mande hesab filter 2");

        filterData = state.listMande.filter(
          (dataItem) =>
            dataItem.codeTafzil && dataItem.codeTafzil.includes(text)
        );
      } else if (placeHolderText.index == 3) {
        console.log("mande hesab filter 3");
        filterData = state.listMande.filter(
          (dataItem) => dataItem.address && dataItem.address.includes(text)
        );
      }
      if (!swBtn) filterData = filterData.filter((x) => x.mande != 0);

      dispatch({ type: "filterData", payload: filterData });
    } else {
      if (!swBtn) {
        console.log("not show mande ziro");
        filterData = state.listMande.filter((dataItem) => dataItem.mande !== 0);

        dispatch({ type: "filterData", payload: filterData });
      } else {
        dispatch({ type: "clearFilter", payload: state.listMande });
        console.log(" show mande ziro");
      }
    }
    setSearchText(text);
  };
  const initialState = {
    loading: false,
    listMande: [],
    filterListMande: [],
    error: null,
    isEnabledSwitch: false,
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
          listMande: action.payload,
          filterListMande: action.payload,
        };
      case "GET_USERS_FAILURE":
        return {
          ...state,
          loading: false,
          error: action.payload,
        };
      case "filterData":
        return {
          ...state,
          filterListMande: action.payload,
        };
      case "clearFilter":
        return {
          ...state,
          filterListMande: action.payload,
        };
      case "sortData":
        return {
          ...state,
          filterListMande: action.payload,
        };
      case "changeSwitch":
        console.log("state.isEnabledSwitch", action.payload);

        return {
          ...state,
          isEnabledSwitch: action.payload,
        };

      default:
        return state;
    }
  };
  const [state, dispatch] = useReducer(reducer, initialState);
  const getListMande = async () => {
    try {
      dispatch({ type: "GET_USERS_REQUEST" });
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        let userCode = object.code;
        console.log(
          urlServer + `Invoice/getMandeHesab?dbName=${db}&userCode=${userCode}`
        );
        await axios
          .get(
            urlServer +
              `Invoice/getMandeHesab?dbName=${db}&userCode=${userCode}`
          )
          .then((response) => {
            dispatch({ type: "GET_USERS_SUCCESS", payload: response.data });

            if (!state.isEnabledSwitch) {
              const filterData = response.data.filter(
                (dataItem) => dataItem.mande !== 0
              );

              dispatch({ type: "filterData", payload: filterData });
            }
            // console.log(response.data);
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
    getListMande();
  }, []);
  const handleButtonPress = ({ item }) => {
    navigation.navigate("Invoice", {
      codeTafzil: item.codeTafzil,
      title: item.title,
      address: item.address,
      tel: item.tel,
      mande: item.mande,
      vaz: item.vaz,
    });
  };
  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        onPress={() => handleButtonPress({ item })}
        style={{
          width: "100%",
          borderRadius: 10,
          backgroundColor: "#4D4D4D",
          marginVertical: 2,
          padding: 5,
          elevation: 10,
        }}
      >
        <View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
          }}
        >
          <View style={styles.item}>
            <Text style={styles.label}>کد مشتری : </Text>
            <Text style={[styles.txtItem, { fontFamily: "Yekan" }]}>
              {item.codeTafzil}
            </Text>
          </View>
        </View>
        <View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={styles.item}
        >
          <Text style={styles.label}>عنوان : </Text>
          <Text style={styles.txtItem}>{item.title}</Text>
        </View>

        <View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={[styles.item]}
        >
          <Text style={styles.label}>نشانی : </Text>
          <Text style={[styles.txtItem, { width: "75%", marginLeft: 5 }]}>
            {item.address}
          </Text>
        </View>

        <View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={styles.item}
        >
          <Text style={styles.label}>شماره تماس : </Text>
          <Text style={styles.txtItem}>{item.tel}</Text>
        </View>

        <View
          style={{ flexDirection: "row-reverse", justifyContent: "flex-end" }}
        >
          <View
            style={{
              flexDirection: "row-reverse",

              backgroundColor: item.vaz === "بد" ? "#91091E" : "#445069",

              borderRadius: 20,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 15,
              paddingVertical: 6,
            }}
          >
            <Text style={[styles.label, { fontSize: 15 }]}>مانده :</Text>

            <Text
              style={[
                styles.txtItem,
                {
                  fontSize: 15,
                  color: "#E7B10A",
                  fontFamily: "Yekan",
                },
              ]}
            >
              {item.mande.toLocaleString()}
            </Text>
            <Text style={[styles.txtItem, { fontSize: 15, marginRight: 4 }]}>
              {item.vaz}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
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
          <View style={styles.modal}>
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

            <View style={styles.viewBtnModalSort}>
              <TouchableOpacity
                style={[
                  styles.btnModalSort,
                  { marginBottom: 10, flexDirection: "row-reverse" },
                ]}
              >
                <Text style={styles.txtModal}>مبلغ</Text>
              </TouchableOpacity>
              <Feather
                name="arrow-down-circle"
                size={32}
                color="#000"
                style={[styles.btnUpDown, { marginBottom: 10 }]}
                onPress={() => {
                  sortData(5);
                  setShowModalSort(false);
                }}
              />
              <Feather
                name="arrow-up-circle"
                size={32}
                color="#000"
                style={[styles.btnUpDown, { marginBottom: 10 }]}
                onPress={() => {
                  sortData(6);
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
          <View style={styles.modal}>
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

  const toggleSwitch = () => {
    console.log(!state.isEnabledSwitch);
    handleSearch(searchText, !state.isEnabledSwitch);
    dispatch({ type: "changeSwitch", payload: !state.isEnabledSwitch });

    //console.log(state);
  };
  return (
    <View style={styles.container}>
      <ModalFilter />
      <ModalSort />
      <View style={styles.header}>
        <View
          style={{
            width: "100%",
            alignItems: "center",
            marginBottom: 25,
          }}
        >
          <Text style={[styles.txtHeader]}>مانده حساب مشتریان</Text>
        </View>

        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 5, left: 10 }}
          onPress={() => navigation.goBack()}
        />

        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "center",
            alignItems: "center",
            // borderRadius: 10,
            // borderWidth: 1,
            paddingRight: 5,
            // borderColor: state.isEnabledSwitch ? "#FFD23F" : "#ccc",
            position: "absolute",
            right: 5,
            top: 5,
          }}
        >
          <Switch
            trackColor={{ false: "#767577", true: "#81b0ff" }}
            thumbColor={state.isEnabledSwitch ? "#f5dd4b" : "#f4f3f4"}
            ios_backgroundColor="#3e3e3e"
            onValueChange={toggleSwitch}
            value={state.isEnabledSwitch}
          />
          <Text
            style={[
              styles.txtHeader,
              {
                fontSize: 10,
                color: state.isEnabledSwitch ? "#FFD23F" : "#ccc",
              },
            ]}
          >
            {/* {state.isEnabledSwitch ? "نمایش مانده صفر" : "عدم نمایش مانده صفر"} */}
            مانده صفر
          </Text>
        </View>

        <View
          style={{
            flexDirection: "row-reverse",
          }}
        >
          <View
            style={{
              flexDirection: "row-reverse",
              position: "relative",
              alignItems: "center",
              flex: 1,
            }}
          >
            <Octicons
              name="search"
              size={24}
              color="#898121"
              style={{
                position: "absolute",
                top: 8,
                left: 6,
                zIndex: 10,
              }}
            />
            {searchText ? (
              <Octicons
                name="x"
                size={24}
                color="#898121"
                style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
                onPress={() => clearSearch()}
              />
            ) : null}

            <TextInput
              style={inputStyle}
              placeholder={placeHolderText.textHolder}
              placeholderTextColor={colors.primary}
              value={searchText}
              onChangeText={(e) => handleSearch(e, state.isEnabledSwitch)}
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
      <View style={{ height: "100%" }}>
        {state.loading ? (
          <LoadingIndicator />
        ) : state.error ? (
          <Text style={{ color: "#FFF" }}>خطا در عملیات گزارش گیری</Text>
        ) : (
          <FlatList
            data={state.filterListMande}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 100 }}
          />
        )}
      </View>
    </View>
  );
};

export default MandeHesab;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 10,
    height: "100%",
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
  header: {
    backgroundColor: "#454545",
    paddingHorizontal: 15,
    paddingTop: 15,

    // justifyContent: "center",
    // alignItems: "center",
    borderRadius: 10,
  },
  txtHeader: {
    color: "#fff",
    // marginBottom: 10,
    // marginTop: 15,
    fontWeight: "500",
    fontSize: 15,
    fontFamily: "Vazir",
  },
  item: {
    flexDirection: "row-reverse",
  },
  txtItem: {
    color: "white",
    fontFamily: "Vazir",
    textAlign: "right",
  },
  label: {
    color: "white",
    //width: 90,
    paddingRight: 10,
    textAlign: "left",
    fontFamily: "Vazir",
  },
  inputView: {
    width: "90%",
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 7,
    flexDirection: "row",
    borderColor: "gray",
    borderWidth: 1,
  },
  input: {
    width: "100%",
    padding: 5,
    paddingRight: 32,
    fontSize: 13,
    textAlign: "right",
    color: colors.black,
    backgroundColor: "#DFD7BF",
    borderRadius: 8,
    marginBottom: 15,
    fontFamily: "Vazir",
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
});
