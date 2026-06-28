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
  Alert,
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
import moment from "moment-jalaali";
import colors from "../../config/colors";

import { TouchableOpacity } from "react-native";
import { useurlContext } from "../../config/context/UrlContext";
import * as Animatable from "react-native-animatable";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const PanelModirFroosh = ({ navigation }) => {
  const [loadingInvoice, setLoadingInvoice] = useState(false);
  const [loadingConfirm, setLoadingConfirm] = useState(false);
  const { urlServer } = useurlContext();
  const [isFocused, setIsFocused] = useState(false);
  const [showModalFilter, setShowModalFilter] = useState(false);
  const [showModalSort, setShowModalSort] = useState(false);
  const [placeHolderText, setPlaceHolderText] = useState({
    index: 1,
    textHolder: "جستجو بر اساس مشتری",
  });

  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );
  const sharhTextChangeHandler = (currentItem, val) => {
    console.log(val);

    const index = state.filterListMande.findIndex(
      (item) => item.num_a === currentItem.num_a
    );
    console.log(index);
    if (index !== -1) {
      const updatedOrderList = [...state.filterListMande];
      updatedOrderList[index].description = val;

      dispatch({ type: "filterData", payload: updatedOrderList });
    }
  };
  const EditOrderSharh = async (sharh, num_a) => {
    setLoadingConfirm(true);
    console.log("Edit sharh order start");
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        console.log(object);
        let db = object.dbName;

        console.log(
          urlServer +
            `Factor/edidDescriptionOrder?dbName=${db}&userCode=${object.code}&num_a=${num_a}&sharh=${sharh}`
        );
        await axios
          .get(
            urlServer +
              `Factor/edidDescriptionOrder?dbName=${db}&userCode=${object.code}&num_a=${num_a}&sharh=${sharh}`
          )
          .then((res) => {
            setLoadingConfirm(false);
            if (res.data === 1) Alert.alert("ویرایش توضیحات انجام شد");
            console.log(res.data);
          })
          .catch((err) => {
            console.log(err);
            Alert.alert("خطا در انجام عملیات");
            setLoadingConfirm(false);
          });
      }
    } catch (error) {
      console.warn("Error");
      console.log(error);
      Alert.alert("خطا در انجام عملیات");
      setLoadingConfirm(false);
    }
  };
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
        a.title_bazaryab > b.title_bazaryab ? 1 : -1
      );
    else if (index == 4)
      sortList = state.filterListMande.sort((a, b) =>
        b.title_bazaryab > a.title_bazaryab ? 1 : -1
      );
    else if (index == 5)
      sortList = state.filterListMande.sort((a, b) =>
        a.num_a > b.num_a ? 1 : -1
      );
    else if (index == 6)
      sortList = state.filterListMande.sort((a, b) =>
        b.num_a > a.num_a ? 1 : -1
      );
    else if (index == 7)
      sortList = state.filterListMande.sort((a, b) =>
        a.date_insert > b.date_insert ? 1 : -1
      );
    else if (index == 7)
      sortList = state.filterListMande.sort((a, b) =>
        b.date_insert > a.date_insert ? 1 : -1
      );
    dispatch({ type: "sortData", payload: sortList });
    console.log(
      "**************************************************************************************"
    );
    console.log("sort list", sortList);
  };

  const handleSearch = (text) => {
    console.log(text);
    console.log("-----------------------------:::", text);
    if (text) {
      setSearchText(text);
      let filterData = [];
      if (placeHolderText.index == 1)
        filterData = state.listMande.filter(
          (dataItem) => dataItem.title && dataItem.title.includes(text)
        );
      else if (placeHolderText.index == 2)
        filterData = state.listMande.filter(
          (dataItem) =>
            dataItem.title_bazaryab && dataItem.title_bazaryab.includes(text)
        );
      else if (placeHolderText.index == 3)
        filterData = state.listMande.filter(
          (dataItem) => dataItem.num_a && dataItem.num_a.includes(text)
        );
      else if (placeHolderText.index == 4)
        filterData = state.listMande.filter(
          (dataItem) =>
            dataItem.date_insert && dataItem.date_insert.includes(text)
        );
      dispatch({ type: "filterData", payload: filterData });
    } else {
      dispatch({ type: "clearFilter", payload: state.listMande });
    }
    setSearchText(text);
  };
  const initialState = {
    loading: false,
    listMande: [],
    filterListMande: [],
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

      default:
        return state;
    }
  };
  const [state, dispatch] = useReducer(reducer, initialState);
  const getResivedOrder = async () => {
    console.log("get order satrt");
    try {
      dispatch({ type: "GET_USERS_REQUEST" });
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        let userCode = object.code;
        console.log(
          urlServer +
            `Bazaryab/getOrderSarparast?dbName=${db}&userCode=${userCode}`
        );
        await axios
          .get(
            urlServer +
              `Bazaryab/getOrderSarparast?dbName=${db}&userCode=${userCode}`
          )
          .then((response) => {
            let newList = response.data.filter((x) => x.taeedModirFroosh === 0);
            dispatch({ type: "GET_USERS_SUCCESS", payload: newList });
            console.log("get order Done");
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
    getResivedOrder();
  }, []);

  const getConfirm = (taeed, item) => {
    Alert.alert(
      "آیا مطمئنید؟",
      "آیا می‌خواهید ادامه دهید؟",
      [
        {
          text: "لغو",
          style: "cancel",
        },
        {
          text: "تایید",
          onPress: () => {
            ConfirmOrder(taeed, item);

            console.log("عملیات انجام شد!");
          },
        },
      ],
      { cancelable: false }
    );
  };
  const ConfirmOrder = async (taeed, item) => {
    setLoadingConfirm(true);
    console.log("Confirm order start");
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        let dateTaeed = moment().locale("fa").format("jYYYY/jMM/jDD");
        console.log(
          urlServer +
            `Factor/ConfirmOrderSarparast?dbName=${db}&userCode=${object.code}&num_a=${item.num_a}&sharh=''&taeed=${item.taeedSarparast}&date_taeed=${dateTaeed}&taeedModirFroosh=${taeed}`
        );
        await axios
          .get(
            urlServer +
              `Factor/ConfirmOrderSarparast?dbName=${db}&userCode=${object.code}&num_a=${item.num_a}&sharh=''&taeed=${item.taeedSarparast}&date_taeed=${dateTaeed}&taeedModirFroosh=${taeed}`
          )
          .then((res) => {
            console.log(res.data);
            item.taeedModirFroosh = taeed;

            let newList = state.listMande.filter(
              (x) => x.taeedModirFroosh === 0
            );
            dispatch({ type: "GET_USERS_SUCCESS", payload: newList });
            console.log("get order Done");
            setLoadingConfirm(false);
            if (taeed === 1) Alert.alert("تایید انجام شد");
            else if (taeed === 2) Alert.alert("عدم تایید انجام شد");
          })
          .catch((err) => {
            Alert.alert("خطا در انجام عملیات");
            setLoadingConfirm(false);
          });
      }
    } catch (error) {
      console.warn("Error");
      console.log(error);
      Alert.alert("خطا در انجام عملیات");
      setLoadingConfirm(false);
    }
  };

  const goToSooratHesab = async (item) => {
    setLoadingInvoice(true);
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log(
          urlServer +
            `Invoice/getMandeHesaOneCustomer?dbName=${db}&codeTafzili=${item.code_tafzili}`
        );
        const { data } = await axios.get(
          urlServer +
            `Invoice/getMandeHesaOneCustomer?dbName=${db}&codeTafzili=${item.code_tafzili}`
        );

        console.log(data);
        if (data[0]) {
          setLoadingInvoice(false);
          navigation.navigate("Invoice", {
            codeTafzil: item.code_tafzili,
            title: item.title,
            address: item.address,
            tel: item.tel,
            mande: data[0].mande,
            vaz: data[0].vaz,
          });
        } else {
          setLoadingInvoice(false);
          Alert.alert("مشتری دارای صورتحساب نمی باشد");
          console.log("Not Found");
        }
      }
    } catch (error) {
      console.warn("Error");
      console.log(error);
    }
  };
  const renderItem = ({ item }) => {
    console.log("=========>", item);
    return (
      <Animatable.View
        animation="fadeInDown"
        duration={1000}
        delay={300}
        style={{
          width: "100%",
          borderRadius: 10,
          backgroundColor: "#4D4D4D",
          marginVertical: 2,
          padding: 5,
          elevation: 10,
        }}
      >
        <Animatable.View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={styles.itemJustify}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.label}>شماره : </Text>
            <Text style={[styles.txtItemNumber, { marginLeft: 5 }]}>
              {item.num_a}
            </Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.label}>تاریخ : </Text>
            <Text style={[styles.txtItemNumber, { marginLeft: 5 }]}>
              {item.date_insert}
            </Text>
          </View>
        </Animatable.View>
        <Animatable.View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={styles.item}
        >
          <Text style={styles.label}>بازاریاب: </Text>
          <Text style={styles.txtItemNumber}>({item.code_bazaryab})</Text>
          <Text style={styles.txtItem}> {item.title_bazaryab}</Text>
        </Animatable.View>

        <Animatable.View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={styles.item}
        >
          <Text style={styles.label}>سرپرست: </Text>
          <Text style={styles.txtItemNumber}>({item.userCode})</Text>
          <Text style={styles.txtItem}> {item.title_sarparast}</Text>
        </Animatable.View>

        <Animatable.View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={styles.item}
        >
          <Text style={styles.label}>عنوان مشتری : </Text>
          <Text style={styles.txtItemNumber}>({item.code_tafzili})</Text>
          <Text style={styles.txtItem}> {item.title}</Text>
        </Animatable.View>

        <Animatable.View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={styles.item}
        >
          <Text style={styles.label}>نحوه تسویه : </Text>

          <Text style={styles.txtItem}> {item.name_tasvie}</Text>
        </Animatable.View>
        <Animatable.View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={styles.item}
        >
          <Text style={styles.label}> زمان ارسال : </Text>
          <Text style={styles.txtItemNumber}> {item.dateTimeErsal}</Text>
        </Animatable.View>
        <Animatable.View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={styles.item}
        >
          <Text style={styles.label}> زمان تایید : </Text>
          <Text style={styles.txtItemNumber}> {item.dateTaeed}</Text>
        </Animatable.View>
        <Animatable.View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={[styles.item, { marginBottom: 5, alignItems: "center" }]}
        >
          <Text style={styles.label}>توضیحات : </Text>
          {/* <Text style={styles.txtItem}>{item.description}</Text> */}
          <TextInput
            style={{
              backgroundColor: "#FEFBF6",
              borderRadius: 15,
              paddingHorizontal: 10,
              flex: 1,
              textAlign: "right",
            }}
            value={item.description}
            onChangeText={(txt) => {
              sharhTextChangeHandler(item, txt);
            }}
          />
          <TouchableOpacity
            style={{ position: "absolute", right: 3 }}
            onPress={() => {
              EditOrderSharh(item.description, item.num_a);
            }}
          >
            <AntDesign name="check" size={24} color="green" />
          </TouchableOpacity>
        </Animatable.View>

        <Animatable.View
          animation="fadeIn"
          duration={1000}
          delay={100}
          style={{
            flexDirection: "row-reverse",

            backgroundColor: "#818FB4",

            borderRadius: 20,
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 15,
            paddingVertical: 6,
          }}
        >
          <Text style={styles.label}>مبلغ : </Text>
          <Text
            style={[
              styles.txtItem,
              {
                fontSize: 15,
                color: "#E0F4FF",
                fontFamily: "Yekan",
              },
            ]}
          >
            {item.price_total_khales.toLocaleString()}
          </Text>
        </Animatable.View>
        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
          }}
        >
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: "#FF9209" }]}
            onPress={() => {
              console.log(item);
              goToSooratHesab(item);
            }}
          >
            {/* <Ionicons name="list" size={wp(3.5)} color="#ccc" /> */}
            <Text style={[styles.txtbtn]}>صورتحساب</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("ListAghlamOrder", {
                num: item.num_a,
                date_insert: item.date_insert,
                code_Tafzili: item.code_tafzili,
                title: item.title,
                description: item.description,
                address: item.address,
                tel: item.tel,
                totalPrice: item.price_total_khales,
              })
            }
            style={[styles.btn, { backgroundColor: "#427D9D" }]}
          >
            <Text style={[styles.txtbtn]}>مشاهده اقلام</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: "#508D69" }]}
            onPress={() => getConfirm(1, item)}
          >
            <AntDesign name="like1" size={wp(3.5)} color="#ccc" />
            <Text style={[styles.txtbtn, { marginRight: 5 }]}>تایید</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.btn, { backgroundColor: "#B31312" }]}
            onPress={() => getConfirm(2, item)}
          >
            <AntDesign name="dislike1" size={wp(3.5)} color="#ccc" />
            <Text style={[styles.txtbtn, { marginRight: 5 }]}>عدم تایید</Text>
          </TouchableOpacity>
        </View>
      </Animatable.View>
    );
  };
  const btnViewHandler = (index) => {
    if (index == 1)
      setPlaceHolderText({ index: 1, textHolder: "جستجو براساس مشتری" });
    else if (index == 2)
      setPlaceHolderText({ index: 2, textHolder: "جستجو براساس بازاریاب " });
    else if (index == 3)
      setPlaceHolderText({
        index: 3,
        textHolder: "جستجو براساس شماره درخواست ",
      });
    else if (index == 4)
      setPlaceHolderText({
        index: 3,
        textHolder: "جستجو براساس تاریخ درخواست ",
      });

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
                <Text style={styles.txtModal}>مشتری</Text>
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
                style={[styles.btnModalSort, { flexDirection: "row-reverse" }]}
              >
                <Text style={styles.txtModal}>بازاریاب</Text>
              </TouchableOpacity>
              <Feather
                name="arrow-down-circle"
                size={32}
                color="#000"
                style={[styles.btnUpDown]}
                onPress={() => {
                  sortData(3);
                  setShowModalSort(false);
                }}
              />
              <Feather
                name="arrow-up-circle"
                size={32}
                color="#000"
                style={[styles.btnUpDown]}
                onPress={() => {
                  sortData(4);
                  setShowModalSort(false);
                }}
              />
            </View>
            <View style={styles.viewBtnModalSort}>
              <TouchableOpacity
                style={[styles.btnModalSort, { flexDirection: "row-reverse" }]}
              >
                <Text style={styles.txtModal}>شماره</Text>
              </TouchableOpacity>
              <Feather
                name="arrow-down-circle"
                size={32}
                color="#000"
                style={[styles.btnUpDown]}
                onPress={() => {
                  sortData(3);
                  setShowModalSort(false);
                }}
              />
              <Feather
                name="arrow-up-circle"
                size={32}
                color="#000"
                style={[styles.btnUpDown]}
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
                <Text style={styles.txtModal}>تاریخ</Text>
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
              <Text style={styles.txtModal}>مشتری</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.btnModal}
              onPress={() => {
                btnViewHandler(2);
                setShowModalFilter(false);
              }}
            >
              <Text style={styles.txtModal}>عنوان بازاریاب</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnModal, { marginBottom: 10 }]}
              onPress={() => {
                btnViewHandler(3);
                setShowModalFilter(false);
              }}
            >
              <Text style={styles.txtModal}>شماره درخواست</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnModal, { marginBottom: 10 }]}
              onPress={() => {
                btnViewHandler(4);
                setShowModalFilter(false);
              }}
            >
              <Text style={styles.txtModal}>تاریخ درخواست</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  return (
    <View style={styles.container}>
      <ModalFilter />
      <ModalSort />
      <View style={styles.header}>
        <Text style={[styles.txtHeader]}>پنل مدیرفروش</Text>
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
            paddingRight: 15,
            paddingLeft: 15,
          }}
        >
          <View
            style={{
              flexDirection: "row-reverse",
              position: "relative",
              alignItems: "center",

              width: "90%",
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
                style={{ position: "absolute", top: 8, right: 8, zIndex: 10 }}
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
      <View style={{ height: "100%" }}>
        {loadingInvoice && <LoadingIndicator />}

        {loadingConfirm && <LoadingIndicator />}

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

export default PanelModirFroosh;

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
    padding: 15,
    height: 130,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
  },
  txtHeader: {
    color: "#fff",
    marginBottom: 15,
    marginTop: 15,
    fontWeight: "500",
    fontSize: wp(4),
    fontFamily: "Vazir",
  },
  item: {
    flexDirection: "row-reverse",
  },
  itemJustify: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
  },
  txtItem: {
    color: "#FEECE2",
    fontFamily: "Vazir",
    textAlign: "right",
    fontSize: wp(3.5),
  },
  txtItemNumber: {
    color: "#FEECE2",
    color: "white",
    fontFamily: "Yekan",
    textAlign: "right",
    fontSize: wp(3.5),
  },
  label: {
    color: "white",
    //width: 90,
    paddingRight: 10,
    textAlign: "left",
    fontFamily: "Vazir",
    fontSize: wp(3.5),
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
  btn: {
    backgroundColor: "green",
    borderRadius: 10,
    padding: 5,
    width: "24%",
    alignItems: "center",
    justifyContent: "center",
    margin: 2,
    flexDirection: "row-reverse",
  },
  txtbtn: {
    color: "#fff",
    fontFamily: "Vazir",
    textAlign: "center",
    fontSize: wp(3.4),
  },
});
