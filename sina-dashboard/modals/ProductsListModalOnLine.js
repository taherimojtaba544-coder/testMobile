import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  Animated,
  TextInput,
  Image,
  Modal,
  Alert,
} from "react-native";
import React, { useEffect, useReducer, useState } from "react";
import * as Location from "expo-location";
import colors from "../config/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";

import axios from "axios";
import { Octicons, FontAwesome, AntDesign, Feather } from "@expo/vector-icons";
import { getProducts } from "../config/database/ProductsDatabase";
import { Dimensions } from "react-native";
import {
  getAllOrderDet,
  getCurrentOrder,
  getMaxShomareOrder,
  insertOrder,
} from "../config/database/OrderTable";
import { Button } from "react-native";
import ToastNotification from "../config/ToastNotification";
import { useurlContext } from "../config/context/UrlContext";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { getProductsVisit } from "../config/database/ProductsVisit";
import { useUserContext } from "../config/context/UserContext";
import MaskInput, { createNumberMask } from "react-native-mask-input";
const UPDATE_QUANTITY = "UPDATE_QUANTITY";
const UPDATE_MEGHDAR = "UPDATE_MEGHDAR";

const updateQuantity = (productCode, value, currentItem) => {
  const ratio = currentItem.ratio;
  const basePrice = currentItem.basePrice;
  const userPrice = currentItem.userPrice;
  const taxOnValueAdded = currentItem.taxOnValueAdded;

  const calculateMeghdar = ratio * value;
  const price = calculateMeghdar * basePrice;
  const priceKhales = price;
  const avarez = (price * taxOnValueAdded) / 100;
  const priceTotal = priceKhales + avarez;

  return {
    type: UPDATE_QUANTITY,
    payload: {
      productCode,
      value,
      calculateMeghdar,
      price,
      priceKhales,
      avarez,
      priceTotal,
    },
  };
};

const updateUserPrice = (productCode, value, currentItem) => {
  const userPrice = value;
  console.log(userPrice);
  return {
    type: "Update_UserPrice",
    payload: {
      productCode,
      userPrice,
    },
  };
};

const updateMeghdar = (productCode, value, currentItem) => {
  const basePrice = currentItem.basePrice;
  const taxOnValueAdded = currentItem.taxOnValueAdded;

  const price = value * basePrice;
  const priceKhales = price;
  const avarez = (price * taxOnValueAdded) / 100;
  const priceTotal = priceKhales + avarez;

  return {
    type: UPDATE_MEGHDAR,
    payload: {
      productCode,
      value,
      price,
      priceKhales,
      avarez,
      priceTotal,
    },
  };
};

const ProductsListModalOnLine = (props) => {
  const digitMask = createNumberMask({
    prefix: [""],
    delimiter: ",",
    separator: ",",
    precision: 3,
  });
  console.log("props", props);
  const { urlServer } = useurlContext();
  const { user } = useUserContext();
  const { urlProductImage } = useurlContext();

  const [btnFilterSelected, setBtnFilterSelected] = useState("1");
  const [showAddeNotify, setShowAddNotify] = useState(false);

  const [imageModalVisible, setImageModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const openImageModal = (imageUri) => {
    setSelectedImage(imageUri);
    setImageModalVisible(true);
  };

  const handleIncreaseQty = (productCode, currentItem) => {
    console.log("handleIncreaseQty");
    dispatch(
      updateQuantity(
        productCode,
        (state.quantities[productCode] || 0) + 1,
        currentItem
      )
    );
  };

  const handleDecreaseQty = (productCode, currentItem) => {
    if (state.quantities[productCode] > 0) {
      dispatch(
        updateQuantity(
          productCode,
          (state.quantities[productCode] || 0) - 1,
          currentItem
        )
      );
    }
  };

  const handleIncreaseMeg = (productCode, currentItem) => {
    dispatch(
      updateMeghdar(
        productCode,
        (state.meghdars[productCode] || 0) + 1,
        currentItem
      )
    );
  };

  const handleDecreaseMeg = (productCode, currentItem) => {
    if (state.meghdars[productCode] > 0) {
      dispatch(
        updateMeghdar(
          productCode,
          (state.meghdars[productCode] || 0) - 1,
          currentItem
        )
      );
    }
  };
  const [location, setLocation] = useState({
    lat: props.lat || "",
    lon: props.lon || "",
  });
  const initialState = {
    loading: false,
    listProduct: [],
    filterListProduct: [],
    error: null,
    userPrice: {},
    quantities: {},
    meghdars: {},
    price: {},
    discount: 0,
    priceKhales: {},
    avarez: {},
    priceTotal: {},
    maxShomare: props.shomare,
    currentDate: props.currentDate,
    sharh: props.sharh,
    orderingName: props.orderingName,
    codeNahveT: props.codeNahveT,
    nameNahveT: props.nameNahveT,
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
          listProduct: action.payload,
          filterListProduct: action.payload,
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
          filterListProduct: action.payload,
        };
      case "clearFilter":
        return {
          ...state,
          filterListProduct: action.payload,
        };
      case "getMax":
        return {
          ...state,
          maxShomare: action.payload,
        };
      case UPDATE_QUANTITY:
        return {
          ...state,
          quantities: {
            ...state.quantities,
            [action.payload.productCode]: action.payload.value,
          },
          meghdars: {
            ...state.meghdars,
            [action.payload.productCode]: action.payload.calculateMeghdar,
          },
          price: {
            ...state.price,
            [action.payload.productCode]: action.payload.price,
          },
          priceKhales: {
            ...state.priceKhales,
            [action.payload.productCode]: action.payload.priceKhales,
          },
          avarez: {
            ...state.avarez,
            [action.payload.productCode]: action.payload.avarez,
          },
          priceTotal: {
            ...state.priceTotal,
            [action.payload.productCode]: action.payload.priceTotal,
          },
        };
      case "Update_UserPrice":
        console.log(
          "============================================>>>>>>>>>>>>>>>>>>>>>>>"
        );
        console.log("==>", action.payload.productCode);
        console.log("==>", action.payload.userPrice);
        return {
          ...state,
          userPrice: {
            ...state.userPrice,
            [action.payload.productCode]: action.payload.userPrice,
          },
        };
      case UPDATE_MEGHDAR:
        return {
          ...state,
          meghdars: {
            ...state.meghdars,
            [action.payload.productCode]: action.payload.value,
          },
          price: {
            ...state.price,
            [action.payload.productCode]: action.payload.price,
          },
          priceKhales: {
            ...state.priceKhales,
            [action.payload.productCode]: action.payload.priceKhales,
          },
          avarez: {
            ...state.avarez,
            [action.payload.productCode]: action.payload.avarez,
          },
          priceTotal: {
            ...state.priceTotal,
            [action.payload.productCode]: action.payload.priceTotal,
          },
        };
      default:
        return state;
    }
  };
  const [state, dispatch] = useReducer(reducer, initialState);
  closeModal = (bool) => {
    props.changeModalVisible(
      bool,
      state.maxShomare,
      props.sharh,
      location.lat,
      location.lon,
      props.orderingName,
      props.codeNahveT,
      props.nameNahveT
    );
  };

  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.black} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );
  const [isFocused, setIsFocused] = useState(false);
  const handleFocus = () => {
    setIsFocused(true);
  };
  const handleBlur = () => {
    setIsFocused(false);
  };
  const inputStyle = {
    ...styles.input,
    borderWidth: isFocused ? 2 : 0,
    borderColor: isFocused ? "#898121" : "red",
    color: isFocused ? "blue" : "black",
  };
  const [searchText, setSearchText] = useState("");
  const clearSearch = () => {
    setSearchText("");
    dispatch({ type: "clearFilter", payload: state.listProduct });
  };
  const convertPersianNumberToEnglish = (text) => {
    const persianNumbers = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
    const englishNumbers = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

    return text.replace(
      /[۰-۹]/g,
      (w) => englishNumbers[persianNumbers.indexOf(w)]
    );
  };
  const handleSearch = (text) => {
    if (text) {
      setSearchText(text);
      // const filterData = state.listProduct.filter((dataItem) =>
      //   dataItem.productName.includes(text)
      // );
      const newText = convertPersianNumberToEnglish(text);

      const filterData = state.listProduct.filter(
        (dataItem) =>
          dataItem.productName.toLowerCase().includes(newText.toLowerCase()) ||
          dataItem.productCode.toLowerCase().includes(newText.toLowerCase())
      );

      dispatch({ type: "filterData", payload: filterData });
    } else {
      dispatch({ type: "clearFilter", payload: state.listProduct });
    }
    setSearchText(text);
  };

  const getOrder = () => {
    console.log("getOrder", state.maxShomare);
    getCurrentOrder(state.maxShomare, (items) => {
      console.log("iiiiiiiiiiiiii", items);
    });
  };
  const getProductVisitedList = () => {
    console.log("btn visit kala pressed");
    try {
      dispatch({ type: "GET_USERS_REQUEST" });
      getProductsVisit(props.codeTafzil, (items) =>
        dispatch({ type: "GET_USERS_SUCCESS", payload: items })
      );
    } catch (error) {
      dispatch({ type: "GET_USERS_FAILURE", payload: error });
    }
  };
  const getProductOffline = async () => {
    try {
      dispatch({ type: "GET_USERS_REQUEST" });
      getProducts(props.codeTabaghe, (items) =>
        dispatch({ type: "GET_USERS_SUCCESS", payload: items })
      );
    } catch (error) {
      dispatch({ type: "GET_USERS_FAILURE", payload: error });
    }
  };
  const getProductList = async () => {
    try {
      dispatch({ type: "GET_USERS_REQUEST" });

      console.log(
        urlServer +
          `Product/getProductListWithFi?dbName=${user.dbName}&codeGroup=${props.codeTabaghe}`
      );
      await axios
        .get(
          urlServer +
            `Product/getProductListWithFi?dbName=${user.dbName}&codeGroup=${props.codeTabaghe}`
        )
        .then((response) => {
          dispatch({ type: "GET_USERS_SUCCESS", payload: response.data });
        })
        .catch((error) => {
          console.log(error);
        });

      // getProducts(props.codeTabaghe, (items) =>
      //   dispatch({ type: "GET_USERS_SUCCESS", payload: items })
      // );
    } catch (error) {
      dispatch({ type: "GET_USERS_FAILURE", payload: error });
    }

    console.log("=======>", state.filterListProduct);
    console.log("EndgetProductsList");
    console.log(state.loading);
  };
  const [userCode, setUserCode] = useState("");
  const retrieveUserData = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let code = object.code;
        setUserCode(code);
        console.log("userCode----->", userCode);
      }
    } catch (error) {
      console.log("خطا در بازیابی اطلاعات:", error);
    }
  };

  useEffect(() => {
    console.log("^^^^^^^^^^^^^^^^", user);

    if (
      props.shomare !== 0 &&
      props.shomare !== null &&
      props.shomare !== undefined
    ) {
      console.log("NOT get locationذذذذذذذذذذذذذذذذذذذذذذذذ");
    } else {
      getLocation();
    }

    console.log("useEffect run");

    console.log("user.orderTabletOffline", user.orderTabletOffline);
    // if (user.orderTabletOffline == 1)
    //Alert.alert("offline:", user.orderTabletOffline.toString());
    // else Alert.alert("online:", user.orderTabletOffline);

    if (user.orderTabletOffline == 1) getProductOffline();
    else getProductList();
    retrieveUserData();
  }, []);

  const insertDet = (
    item,
    quantity,
    meg,
    price,
    priceKhales,
    avarez,
    priceTotal,
    shomare,
    dateInsert,
    codeTabaghe,
    nameTabaghe,
    latOrder,
    lonOrder,
    sharh,
    orderingName,
    codeNahveT,
    nameNahveT,
    userPrice1
  ) => {
    console.log("userCode----->", userCode);

    insertOrder(
      item.productCode,
      item.productName,
      item.ratio,
      item.taxOnValueAdded,
      item.basePrice,
      item.minPrice,
      item.maxPrice,
      item.unitName,
      item.unitValue,
      quantity,
      meg,
      price,
      0,
      priceKhales,
      avarez,
      priceTotal,
      props.codeTafzil,
      props.title,
      shomare,
      dateInsert,
      codeTabaghe,
      nameTabaghe,
      latOrder,
      lonOrder,
      sharh,
      userCode,
      orderingName,
      codeNahveT,
      nameNahveT,
      userPrice1
    );
  };
  const addToOrderLocal = (
    item,
    quantity,
    meg,
    price,
    priceKhales,
    avarez,
    priceTotal,
    userprice1
  ) => {
    if (meg <= item.remaining) {
      if (
        state.maxShomare == 0 ||
        state.maxShomare == undefined ||
        state.maxShomare == null
      ) {
        console.log("agar maxshomare=0 bashad");
        getMaxShomareOrder((maxShomare) => {
          dispatch({ type: "getMax", payload: maxShomare });

          insertDet(
            item,
            quantity,
            meg,
            price,
            priceKhales,
            avarez,
            priceTotal,
            maxShomare,
            state.currentDate,
            props.codeTabaghe,
            props.nameTabaghe,
            location.lat,
            location.lon,
            props.sharh,
            props.orderingName,
            props.codeNahveT,
            props.nameNahveT,
            userprice1
          );
        });
      } else {
        insertDet(
          item,
          quantity,
          meg,
          price,
          priceKhales,
          avarez,
          priceTotal,
          state.maxShomare,
          state.currentDate,
          props.codeTabaghe,
          props.nameTabaghe,
          location.lat,
          location.lon,
          props.sharh,
          props.orderingName,
          props.codeNahveT,
          props.nameNahveT,
          userprice1
        );
      }
      setShowAddNotify(true);
      setTimeout(() => {
        setShowAddNotify(false);
      }, 2000);
    } else {
      Alert.alert("مقدار وارد شده از موجودی کالا بیشتر است");
    }
    console.log("s2", state.maxShomare);
  };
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
  const convertPersianToEnglishNumbers = (text) => {
    const persianToEnglishMap = {
      "۰": "0",
      "۱": "1",
      "۲": "2",
      "۳": "3",
      "۴": "4",
      "۵": "5",
      "۶": "6",
      "۷": "7",
      "۸": "8",
      "۹": "9",
    };

    return text
      .split("")
      .map((char) => persianToEnglishMap[char] || char)
      .join("");
  };
  const updateManualQty = (e, productCode, currentItem) => {
    console.log("e:", e);
    console.log("e2:=>", convertPersianToEnglishNumbers(e));
    e = convertPersianToEnglishNumbers(e);
    console.log("updateManualQty");
    dispatch(updateQuantity(productCode, e, currentItem));
  };
  const updateManualMeghdar = (e, productCode, currentItem) => {
    console.log(e);
    dispatch(updateMeghdar(productCode, e, currentItem));
  };
  const handleTextChange = (productCode, e, currentItem) => {
    console.log("eeeeeeeeee", e);
    e = parseInt(e, 10).toString();
    console.log("eeeeeeeeee", e);
    dispatch(updateUserPrice(productCode, e, currentItem));
  };
  const renderItem = ({ item, index }) => {
    const productCode = item.productCode;
    const imageUrl = item.imageUrl;
    const userPrice1 = state.userPrice[productCode] || 0;
    const quantity = state.quantities[productCode] || 0;

    const meg = state.meghdars[productCode] || 0;

    const price = state.price[productCode] || 0;
    const priceKhales = state.priceKhales[productCode] || 0;
    const avarez = state.avarez[productCode] || 0;
    const priceTotal = state.priceTotal[productCode] || 0;

    const remaining = item.remaining;
    console.log(remaining);
    console.log(item);

    return (
      <TouchableOpacity
        style={{
          borderRadius: 5,
          borderWidth: 1,
          borderColor: "#4F709C",
          marginBottom: hp(0.64),
          paddingVertical: hp(1.283),
          paddingHorizontal: wp(2.5463),
        }}
        onPress={() => {
          console.log("item.productCode::", item.productCode);
        }}
      >
        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.itemNumber}>ردیف : {index + 1}</Text>
        </View>
        <View style={{ flexDirection: "row-reverse" }}>
          <Text
            style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
          >
            کد کالا :
          </Text>
          <Text style={styles.itemNumber}>{item.productCode}</Text>
        </View>
        <View style={{ flexDirection: "row-reverse" }}>
          <Text
            style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
          >
            عنوان کالا :
          </Text>
          <Text style={styles.item}>{item.productName}</Text>
        </View>
        <View style={styles.productValContainer}>
          <View style={styles.productPriceContainer}>
            <View style={[styles.viewBtnTedMeg]}>
              <Text style={[styles.item, { width: wp(14), textAlign: "left" }]}>
                تعداد
              </Text>
              <Text
                style={styles.addTedMeg}
                onPress={() => handleIncreaseQty(productCode, item)}
              >
                +
              </Text>
              <TextInput
                placeholder="تعداد"
                onChangeText={(e) => {
                  updateManualQty(e, productCode, item);
                }}
                value={quantity.toString()}
                style={styles.btnTedMeg}
              />
              <Text
                style={styles.subTedMeg}
                onPress={() => handleDecreaseQty(productCode, item)}
              >
                -
              </Text>
            </View>
            <View style={styles.viewBtnTedMeg}>
              <Text style={[styles.item, { width: wp(14), textAlign: "left" }]}>
                مقدار
              </Text>
              <Text
                style={styles.addTedMeg}
                onPress={() => handleIncreaseMeg(productCode, item)}
              >
                +
              </Text>
              <TextInput
                placeholder="مقدار"
                value={meg.toString()}
                style={styles.btnTedMeg}
                onChangeText={(e) => {
                  updateManualMeghdar(e, productCode, item);
                  console.log(e);
                }}
              />
              <Text
                style={styles.subTedMeg}
                onPress={() => handleDecreaseMeg(productCode, item)}
              >
                -
              </Text>
            </View>

            <View style={{ flexDirection: "row-reverse", marginTop: hp(0.64) }}>
              <Text style={[styles.item, { width: wp(14), textAlign: "left" }]}>
                فی:
              </Text>
              <Text style={styles.itemNumber}>
                {item.basePrice.toLocaleString()}
              </Text>
            </View>

            <View style={{ flexDirection: "row-reverse", marginTop: hp(0.64) }}>
              <View style={{ flexDirection: "row-reverse" }}>
                <Text
                  style={[styles.item, { width: wp(14), textAlign: "left" }]}
                >
                  مالیات :
                </Text>
                <Text style={styles.itemNumber}>{avarez.toLocaleString()}</Text>
              </View>
            </View>

            <View
              style={{
                flexDirection: "row-reverse",
                marginTop: hp(0.64),
                marginBottom: hp(0.64),
              }}
            >
              <Text style={[styles.item, { width: wp(14), textAlign: "left" }]}>
                مبلغ:
              </Text>
              <Text style={styles.itemNumber}>
                {priceTotal.toLocaleString()}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row-reverse",
                marginTop: hp(0.64),
                marginBottom: hp(0.64),
                backgroundColor: "#A5C9CA",
                borderRadius: 15,
                padding: 5,
              }}
            >
              <Text style={[styles.item, { width: wp(18), textAlign: "left" }]}>
                موجودی کالا:
              </Text>
              <Text style={styles.itemNumber}>{remaining}</Text>
              <Text style={styles.item}>{item.unitValue}</Text>
            </View>

            <View
              style={{
                flexDirection: "row-reverse",
                marginTop: hp(0.64),
                marginBottom: hp(0.64),
                alignItems: "center",
                backgroundColor: "#A5C9CA",
                borderRadius: 15,
                padding: 5,
              }}
            >
              <Text style={[styles.item, { textAlign: "left" }]}>
                فی پیشنهادی:
              </Text>

              {/* <TextInput
                style={{
                  backgroundColor: "#fff",
                  flex: 1,
                  marginRight: 5,
                  borderRadius: 15,
                  padding: 5,
                }}
                keyboardType="numeric"
                value={item.userPrice}
              /> */}

              <MaskInput
                style={{
                  backgroundColor: "#fff",
                  flex: 1,
                  borderRadius: 15,
                  marginRight: 5,
                  padding: 5,
                  fontFamily: "Yekan",
                  fontSize: wp(2.8),
                }}
                mask={digitMask}
                keyboardType="number-pad"
                value={userPrice1.toString()}
                onChangeText={(masked, unmasked) =>
                  handleTextChange(item.productCode, unmasked, item)
                }
              />
            </View>
          </View>
          <View style={styles.imageContainer}>
            <TouchableOpacity
              onPress={() => openImageModal(urlProductImage + imageUrl)}
            >
              <Image
                source={{
                  uri: urlProductImage + imageUrl,
                }}
                style={styles.imageProduct}
                resizeMode="center"
              />
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                borderRadius: 10,
                paddingVertical: hp(1.0242),
                paddingHorizontal: wp(2.037),
                flexDirection: "row-reverse",
                backgroundColor: "#CDC2AE",
                justifyContent: "center",
                alignItems: "center",
                marginTop: 10,
                marginBottom: 5,
              }}
              onPress={() => {
                console.log("item", item);
                console.log("userpriceeeee", userPrice1);
                addToOrderLocal(
                  item,
                  quantity,
                  meg,
                  price,
                  priceKhales,
                  avarez,
                  priceTotal,
                  userPrice1
                );
              }}
            >
              <FontAwesome name="plus" size={wp(4.59)} color="#1A120B" />
              <Text
                style={{
                  fontFamily: "Vazir",
                  fontSize: wp(3.0556),
                  marginRight: wp(1.2731),
                }}
              >
                اضافه به سفارش
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    );
  };
  return (
    <View
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(79,112,156,0.6)",
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: "94%",
          height: "94%",
          backgroundColor: "#FCE9F1",
          borderRadius: 10,
          paddingVertical: hp(1.0242),
          paddingHorizontal: wp(2.037),
        }}
      >
        <View
          style={{
            backgroundColor: "#D8C4B6",
            borderRadius: 10,
            //flex: 1.2,
            //height: 50,
          }}
        >
          {/* <Button title="Get Current Order" onPress={() => getOrder()} /> */}
          {/* <Button title="Close Modal" onPress={() => closeModal(false)} /> */}
          {/* <Button title="Drop Order" onPress={() => dropOrder()} /> */}
          {/* <Button title="Delete Order" onPress={() => deleteAllOrder()} /> */}
          {/* <Button title="Create Order" onPress={() => createTableOrder()} /> */}
          {/* <Button title="get Location" onPress={() => getLocation()} /> */}
          {/* <Button title="Drop product" onPress={() => dropProducts()} />
          <Button title="create product" onPress={() => createTableProduct()} />
          <Button title="Get product" onPress={() => getAllProducts()} /> */}

          <View
            style={{
              flexDirection: "row-reverse",
              paddingVertical: hp(0.64),
              paddingHorizontal: wp(1.2713),
              justifyContent: "space-between",
            }}
          >
            <View style={styles.viewHeaderInfo}>
              <Text style={styles.txtHeaderInfo}>شماره سفارش :</Text>
              <Text style={styles.txtHeaderInfoNumber}>{state.maxShomare}</Text>
            </View>
            <View style={styles.viewHeaderInfo}>
              <Text style={styles.txtHeaderInfo}>تاریخ :</Text>
              <Text style={styles.txtHeaderInfoNumber}>
                {state.currentDate}
              </Text>
            </View>
            <View style={styles.viewHeaderInfo}>
              <AntDesign
                name="closecircleo"
                size={wp(6.1111)}
                color="black"
                onPress={() => closeModal(false)}
              />
            </View>
          </View>
          <View style={styles.viewHeaderInfo}>
            <Text style={styles.item}>کد مشتری :</Text>
            <Text style={styles.itemNumber}>{props.codeTafzil}</Text>
          </View>
          <View style={styles.viewHeaderInfo}>
            <Text style={styles.item}>عنوان مشتری :</Text>
            <Text style={styles.item}>{props.title}</Text>
          </View>
          <View style={styles.viewHeaderInfo}>
            <Text style={styles.item}>شرح:</Text>
            <Text style={styles.item}>{props.sharh}</Text>
          </View>

          <View style={styles.viewHeaderInfo}>
            <Text style={styles.item}>سفارش دهنده:</Text>
            <Text style={styles.item}>{props.orderingName}</Text>
          </View>

          <View style={styles.viewHeaderInfo}>
            <Text style={styles.item}>نحوه تسویه:</Text>
            <Text style={styles.item}>{props.nameNahveT}</Text>
          </View>
        </View>
        <View
          style={{
            // borderWidth: 1,
            // borderColor: "#4F709C",
            borderRadius: 10,
            marginTop: 10,
            //height: HEIGHT_MODAL - 270,
            flex: 1,
          }}
        >
          <View
            style={{
              flexDirection: "row-reverse",
              justifyContent: "space-evenly",
              marginBottom: 5,
            }}
          >
            <TouchableOpacity
              style={
                btnFilterSelected == "1"
                  ? styles.btnFilterActive
                  : styles.btnFilter
              }
              onPress={() => {
                setBtnFilterSelected("1");
                getProductOffline();
              }}
            >
              {btnFilterSelected == "1" && (
                <Feather name="check-circle" size={24} color="black" />
              )}
              <Text style={styles.txtBtnFilter}>همه کالاها</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={
                btnFilterSelected == "2"
                  ? styles.btnFilterActive
                  : styles.btnFilter
              }
              onPress={() => {
                getProductVisitedList();
                setBtnFilterSelected("2");
              }}
            >
              {btnFilterSelected == "2" && (
                <Feather name="check-circle" size={24} color="black" />
              )}

              <Text style={styles.txtBtnFilter}>کالاهای ویزیت شده</Text>
            </TouchableOpacity>
          </View>
          <View
            style={{
              flexDirection: "row-reverse",
              position: "relative",
              alignItems: "center",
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
              placeholder=" کد یا نام کالا را وارد کنید"
              placeholderTextColor={colors.primary}
              value={searchText}
              onChangeText={handleSearch}
              onFocus={handleFocus}
              onBlur={handleBlur}
            />
          </View>
          {state.loading ? (
            // <Text>Loading...</Text>
            <LoadingIndicator />
          ) : state.error ? (
            <Text style={{ color: "#FFF" }}>خطا در عملیات گزارش گیری</Text>
          ) : (
            <FlatList
              data={state.filterListProduct}
              renderItem={renderItem}
              keyExtractor={(item) => item.productCode}
            />
          )}
          <Modal
            visible={imageModalVisible}
            transparent={true}
            animationType="slide"
          >
            <View style={styles.modalImageContainer}>
              <AntDesign
                name="closecircleo"
                size={wp(6.1111)}
                color="#aaa"
                onPress={() => setImageModalVisible(false)}
              />
              <Image source={{ uri: selectedImage }} style={styles.fullImage} />
            </View>
          </Modal>
        </View>
        <View
          style={{
            justifyContent: "center",
            alignItems: "center",
            paddingVertical: hp(1.283),
            paddingHorizontal: wp(2.5463),

            // borderTopWidth: 1,
            //borderTopColor: "#F29727",
          }}
        >
          <View style={styles.footerView}></View>
        </View>
      </View>

      {showAddeNotify && (
        <ToastNotification
          type="check-circle"
          text1="توجه"
          text2="کالا به سفارش اضافه گردید"
        />
      )}
    </View>
  );
};

export default ProductsListModalOnLine;

const styles = StyleSheet.create({
  modalImageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.9)",
  },
  fullImage: {
    width: "90%",
    height: "90%",
    resizeMode: "contain",
  },
  btnFilter: {
    backgroundColor: "#F99417",
    width: 155,
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
    borderRadius: 15,
    flexDirection: "row-reverse",
  },
  btnFilterActive: {
    backgroundColor: "#5B9A8B",
    width: 155,
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
    borderRadius: 15,
    flexDirection: "row-reverse",
  },
  txtBtnFilter: {
    color: "#0F0F0F",
    fontFamily: "Vazir",
    marginRight: 5,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    color: colors.ligth,
  },

  loadingText: {
    marginTop: 10,
    color: colors.black,
    fontFamily: "Vazir",
    fontSize: 16,
  },
  txtHeaderInfo: {
    color: "black",
    fontFamily: "Vazir",
    fontSize: wp(3.0556),
  },
  txtHeaderInfoNumber: {
    fontFamily: "Yekan",
    fontSize: wp(3.0556),
  },
  viewHeaderInfo: {
    flexDirection: "row-reverse",
    paddingVertical: hp(0.64),
    paddingHorizontal: wp(1.2731),
  },
  item: {
    color: "black",
    fontFamily: "Vazir",
    fontSize: wp(3.0556),
  },
  itemNumber: {
    color: "black",
    fontFamily: "Yekan",
    fontSize: wp(3.0556),
  },
  input: {
    width: "100%",
    paddingVertical: hp(0.64),
    paddingHorizontal: wp(1.2731),
    paddingRight: wp(8.148),
    fontSize: wp(3.15),
    textAlign: "right",
    color: colors.black,
    backgroundColor: "#DFD7BF",
    borderRadius: 8,
    marginBottom: hp(1.0242),
    fontFamily: "Vazir",
  },
  footerView: {
    justifyContent: "center",
    alignItems: "center",

    width: "80%",
  },

  viewBtnTedMeg: {
    flexDirection: "row-reverse",
    marginTop: hp(1),
  },
  addTedMeg: {
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    marginRight: wp(0.8),

    width: wp(7.639),
    height: hp(3.85),
    paddingTop: hp(0.64),
    textAlign: "center",
    fontSize: wp(3.15),
    backgroundColor: "#A5C9CA",
  },
  subTedMeg: {
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    fontSize: wp(3.15),
    width: wp(7.639),
    height: hp(3.85),
    paddingTop: hp(0.64),
    textAlign: "center",

    backgroundColor: "#A5C9CA",
  },
  btnTedMeg: {
    width: wp(7.639),
    height: hp(3.85),
    fontSize: wp(3.15),
    textAlign: "center",

    fontFamily: "Yekan",
    backgroundColor: "#ccc",
  },
  productValContainer: {
    flexDirection: "row-reverse",
    marginTop: 5,
    // justifyContent: "space-around",
    // backgroundColor: "#E5CFF7",
    borderRadius: 20,
  },
  imageContainer: {
    justifyContent: "center",
    alignItems: "center",
    // backgroundColor: "#818FB4",
    flex: 1,
  },
  imageProduct: {
    width: wp(32.5925),
    height: hp(17.8047),
    borderRadius: 10,
    backgroundColor: "#EBE3D5",
    marginTop: 5,
  },
  productPriceContainer: {
    //backgroundColor: "#ED5AB3",
    justifyContent: "center",
  },
});
