import { StyleSheet, Text, View } from "react-native";
import React, { useCallback, useEffect, useReducer, useState } from "react";

import colors from "../config/colors";

import { TouchableOpacity } from "react-native";
import { TextInput } from "react-native";
import {
  MaterialIcons,
  FontAwesome,
  FontAwesome5,
  Ionicons,
  AntDesign,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { Modal } from "react-native";
import CustomerList from "../modals/CustomerList";
import NewCustomer from "../screens/NewCustomer";
import ProductsListModalLocal from "../modals/ProductsListModalLocal";

import {
  UpdateOrder,
  UpdateOrderById,
  UpdateOrderOrderingName,
  UpdateOrderSharh,
  deleteOrderById,
  getCurrentOrder,
} from "../config/database/OrderTable";
import { FlatList } from "react-native";
import moment from "moment-jalaali";
import ToastNotification from "../config/ToastNotification";
import { useNavigation } from "@react-navigation/native";
import { Alert } from "react-native";
import { Dimensions } from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { Button } from "react-native";
import {
  createTableCustomerTour,
  dropCustomerTour,
  insertCustomerTour,
} from "../config/database/CustomersRout";
import {
  createTableCustomer,
  dropCustomer,
  insertCustomer,
} from "../config/localDatabase";
import axios from "axios";
import { useurlContext } from "../config/context/UrlContext";
import { useUserContext } from "../config/context/UserContext";
import { ActivityIndicator } from "react-native";
import {
  createTableCategory,
  dropCategory,
  getAllCategory,
  insertCategory,
} from "../config/database/CategoryTable";
import ProductsListModalOnLine from "../modals/ProductsListModalOnLine";

const { width, height } = Dimensions.get("window");
const OrderOfline = ({ route }) => {
  const navigation = useNavigation();
  const { urlServer } = useurlContext();
  const { user } = useUserContext();
  const { itemSend } = route.params;

  const handleQty = (currentItem, type, value) => {
    const index = state.orderList.findIndex(
      (item) => item.productCode === currentItem.productCode
    );
    if (index !== -1) {
      const updatedOrderList = [...state.orderList];

      //updatedOrderList[index].Quantity += 1;
      if (type != "manual") {
        if (type === "add") {
          currentItem.Quantity += 1;
        } else if (type === "sub") {
          if (currentItem.Quantity !== 0) {
            currentItem.Quantity -= 1;
          }
        }
      } else {
        currentItem.Quantity = value;
      }
      const qty = currentItem.Quantity;
      const ratio = currentItem.ratio;
      const basePrice = currentItem.basePrice;
      const taxOnValueAdded = currentItem.taxOnValueAdded;

      const calculateMeghdar = ratio * qty;
      const price = calculateMeghdar * basePrice;
      const priceKhales = price;
      const avarez = (price * taxOnValueAdded) / 100;
      const priceTotal = priceKhales + avarez;

      updatedOrderList[index].Quantity = qty;
      updatedOrderList[index].Meghdar = calculateMeghdar;
      updatedOrderList[index].Price = price;
      updatedOrderList[index].priceKhales = priceKhales;
      updatedOrderList[index].avarez = avarez;
      updatedOrderList[index].priceTotal = priceTotal;

      dispatch({
        type: "GET_USERS_SUCCESS",
        payload: updatedOrderList,
      });
    }
  };

  const handleMeg = (currentItem, type, value) => {
    const index = state.orderList.findIndex(
      (item) => item.productCode === currentItem.productCode
    );
    if (index !== -1) {
      const updatedOrderList = [...state.orderList];

      //updatedOrderList[index].Quantity += 1;
      if (type != "manual") {
        if (type === "add") {
          currentItem.Meghdar += 1;
        } else if (type === "sub") {
          if (currentItem.Meghdar !== 0) {
            currentItem.Meghdar -= 1;
          }
        }
      } else {
        currentItem.Meghdar = value;
      }
      const meg = currentItem.Meghdar;
      const basePrice = currentItem.basePrice;
      const taxOnValueAdded = currentItem.taxOnValueAdded;

      const price = meg * basePrice;
      const priceKhales = price;
      const avarez = (price * taxOnValueAdded) / 100;
      const priceTotal = priceKhales + avarez;

      updatedOrderList[index].Meghdar = meg;
      updatedOrderList[index].Price = price;
      updatedOrderList[index].priceKhales = priceKhales;
      updatedOrderList[index].avarez = avarez;
      updatedOrderList[index].priceTotal = priceTotal;

      dispatch({
        type: "GET_USERS_SUCCESS",
        payload: updatedOrderList,
      });
    }
  };

  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>در حال بروزرسانی...</Text>
    </View>
  );

  let currentDate = "";
  currentDate =
    itemSend.DateInsert || moment().locale("fa").format("jYYYY/jMM/jDD");

  const initialState = {
    loading: false,
    orderList: [],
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
          orderList: action.payload,
        };
      case "GET_USERS_FAILURE":
        return {
          ...state,
          loading: false,
          error: action.payload,
        };
      case "DELETE_ORDER_SUCCESS":
        return {
          ...state,
          loading: false,
          orderList: state.orderList.filter(
            (item) => item.Id !== action.payload
          ),
        };
      case "DELETE_ORDER_FAILURE":
        return {
          ...state,
          loading: false,
          error: action.payload,
        };
      default:
        return state;
    }
  };
  const [showNotify, setShowNotify] = useState(false);
  const [showUpdateNotify, setShowUpdateNotify] = useState(false);
  const [state, dispatch] = useReducer(reducer, initialState);
  const [order, setOrder] = useState({
    shomare: itemSend.Shomare || 0, //  مقدار نداشت آنگه شماره صفر باشدitemSend.Shomare  اگر
    sharh: itemSend.Sharh || "",
    lat: itemSend.latOrder || "",
    lon: itemSend.lonOrder || "",
    orderingName: itemSend.OrderingName || "",
  });

  const [listType, setListType] = useState("");
  const [isSentToServer, setIsSentToServer] = useState(false);
  const [isInsertedOrder, setIsInsertedorder] = useState(false);

  const [loadingRefresh, setLoadingRefresh] = useState(false);

  const [showUpdateCustomers, setShowUpdateCustomers] = useState(false);
  const [errorUpdateCustomers, setErrorUpdateCustomers] = useState(false);

  const getOrderList = (sh) => {
    const isSend = !!itemSend.ShomareInServer && itemSend.ShomareInServer !== 0; // Convert ShomareInServer to a boolean

    setIsSentToServer(isSend);

    console.log(isSentToServer);

    console.log("*-*-*-*-*-*-*", sh);
    sh ??= 0;
    const isInserted = isSend || sh != 0;
    setIsInsertedorder(isInserted);

    //sh = order?.shomare ?? 0;

    try {
      dispatch({ type: "GET_USERS_REQUEST" });
      console.log("order.shomare", sh);
      getCurrentOrder(sh, (items) => {
        dispatch({ type: "GET_USERS_SUCCESS", payload: items });
        console.log("order form ", items);
      });
    } catch (error) {
      dispatch({ type: "GET_USERS_FAILURE", payload: error });
    }
  };
  const goToProductModal = (bool, sh, sharh, lat, lon, orderingName) => {
    setOrder({
      shomare: sh,
      sharh: sharh,
      lat: lat,
      lon: lon,
      orderingName: orderingName,
    });

    setIsProductModalVisible(bool);
    getOrderList(sh);
  };

  const [isCusomerModalVisible, setIsCustomerModalVisible] = useState(false);
  const [isProductModalVisible, setIsProductModalVisible] = useState(false);
  const [newCustomer, setNewCustomer] = useState(false);

  const handleBackFromNewCustomer = useCallback(
    (newcustomerCode, newtitle, selectedGroup) => {
      setNewCustomer(false);
      console.log(newcustomerCode);
      console.log(newtitle);
      console.log(selectedGroup);
      setCodeTafzil({
        codeTafzil: newcustomerCode,
        title: newtitle,
        codeTabaghe: selectedGroup.codeTabaghe,
        nameTabaghe: selectedGroup.nameTabaghe,
      });
    },
    []
  );

  const [tafzil, setCodeTafzil] = useState({
    codeTafzil:
      itemSend.CodeTafzil !== undefined ? itemSend.CodeTafzil.toString() : "",

    title: itemSend.TitleTafzil || "",
    codeTabaghe: itemSend.CodeTabaghe || "",
    nameTabaghe: itemSend.NameTabaghe || "",
  });

  const goToCustomerModal = (bool) => {
    setIsCustomerModalVisible(bool);
  };

  const handleChangeTextTafzil = (selectedCustomer) => {
    setCodeTafzil({
      codeTafzil: selectedCustomer.codeTafzil.toString(),
      title: selectedCustomer.title,
      codeTabaghe: selectedCustomer.codeTabaghe,
      nameTabaghe: selectedCustomer.nameTabaghe,
    });
  };
  useEffect(() => {
    console.log("getOrderList");
    getOrderList(itemSend.Shomare || 0);
  }, []);

  const handleSharhChange = (newSharh) => {
    setOrder((prevOrder) => ({
      ...prevOrder,
      sharh: newSharh,
    }));
  };
  const handleOrderingNameChange = (newOrderingName) => {
    setOrder((prevOrder) => ({
      ...prevOrder,
      orderingName: newOrderingName,
    }));
  };
  const handleDeleteItem = (Id) => {
    Alert.alert(
      "حذف آیتم",
      "آیا از حذف آیتم اطمینان دارید؟",
      [
        {
          text: "لغو",
          style: "cancel",
        },
        {
          text: "تایید",
          onPress: () => {
            deleteOrderById(
              Id,
              () => {
                // انجام عملیات حذف با موفقیت
                dispatch({ type: "DELETE_ORDER_SUCCESS", payload: Id });
              },
              (error) => {
                dispatch({ type: "DELETE_ORDER_FAILURE", payload: error });
                // انجام عملیات حذف با خطا مواجه شد
                console.log("Error occurred while deleting the item:", error);
              }
            );
          },
        },
      ],
      { cancelable: true }
    );
  };
  const totalAllPrices = state.orderList.reduce(
    (sum, item) => sum + item.priceTotal,
    0
  );
  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          backgroundColor: "#4D4646",
          paddingVertical: hp(0.26),
          paddingHorizontal: wp(0.51),
          marginTop: hp(0.5121),
          borderRadius: 10,
          borderColor: "#F49D1A",
          borderWidth: 1,
          elevation: 3,
        }}
      >
        <View
          style={{
            flexDirection: "row-reverse",

            paddingRight: wp(2.5463),
            marginTop: 5,
            alignItems: "center",
          }}
        >
          <View
            style={{
              flexDirection: "row-reverse",
            }}
          >
            <Text
              style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
            >
              کد کالا :
            </Text>
            <Text style={styles.itemNumber}>{item.productCode}</Text>
          </View>
          <View style={styles.btnSaveDeleteContainer}>
            <TouchableOpacity
              onPress={() => {
                handleDeleteItem(item.Id);
              }}
              style={[
                styles.btnAdd,
                {
                  backgroundColor: isSentToServer ? "#888" : "#BB2525",
                  marginRight: 5,
                },
              ]}
              disabled={isSentToServer}
            >
              <MaterialIcons
                name="delete-forever"
                size={wp(4.59)}
                color="#fff"
              />
              {/* <Text style={styles.item}>حذف</Text> */}
            </TouchableOpacity>
            <TouchableOpacity
              disabled={isSentToServer}
              style={[
                styles.btnAdd,
                {
                  backgroundColor: isSentToServer ? "#888" : "#1B9C85",
                },
              ]}
              onPress={() => {
                UpdateOrderById(item);
                setShowUpdateNotify(true);
                setTimeout(() => {
                  setShowUpdateNotify(false);
                }, 2000);
              }}
            >
              <FontAwesome5 name="save" size={wp(4.59)} color="#fff" />
              {/* <Text style={[styles.textAdd, { color: "#fff" }]}>ثبت ویرایش</Text> */}
            </TouchableOpacity>
          </View>
        </View>
        <View style={{ flexDirection: "row-reverse" }}>
          <Text
            style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
          >
            عنوان کالا :
          </Text>
          <Text style={styles.item}>{item.productName}</Text>
        </View>
        <View style={{ flexDirection: "row-reverse" }}>
          <View style={styles.viewBtnTedMeg}>
            <Text
              style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
            >
              تعداد
            </Text>
            <Text
              style={[
                styles.addTedMeg,
                {
                  backgroundColor: isSentToServer
                    ? "#888"
                    : styles.addTedMeg.backgroundColor,
                },
              ]}
              onPress={() => handleQty(item, "add", 0)}
              disabled={isSentToServer}
            >
              +
            </Text>
            <TextInput
              placeholder="تعداد"
              value={item.Quantity.toString()}
              style={styles.btnTedMeg}
              disabled={isSentToServer}
              onChangeText={(e) => {
                handleQty(item, "manual", e);
                console.log(e);
              }}
            />
            <Text
              style={[
                styles.subTedMeg,
                {
                  backgroundColor: isSentToServer
                    ? "#888"
                    : styles.subTedMeg.backgroundColor,
                },
              ]}
              onPress={() => handleQty(item, "sub", 0)}
              disabled={isSentToServer}
            >
              -
            </Text>
          </View>
          <View style={styles.viewBtnTedMeg}>
            <Text
              style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
            >
              مقدار
            </Text>
            <Text
              style={[
                styles.addTedMeg,
                {
                  backgroundColor: isSentToServer
                    ? "#888"
                    : styles.addTedMeg.backgroundColor,
                },
              ]}
              disabled={isSentToServer}
              onPress={() => handleMeg(item, "add", 0)}
            >
              +
            </Text>
            <TextInput
              placeholder="مقدار"
              value={item.Meghdar.toString()}
              style={styles.btnTedMeg}
              disabled={isSentToServer}
              onChangeText={(e) => {
                handleMeg(item, "manual", e);
                console.log(e);
              }}
            />
            <Text
              style={[
                styles.subTedMeg,
                {
                  backgroundColor: isSentToServer
                    ? "#888"
                    : styles.addTedMeg.backgroundColor,
                },
              ]}
              disabled={isSentToServer}
              onPress={() => handleMeg(item, "sub", 0)}
            >
              -
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row-reverse" }}>
          <Text
            style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
          >
            فی:
          </Text>
          <Text style={styles.itemNumber}>
            {item.basePrice.toLocaleString()}
          </Text>
        </View>
        <View style={{ flexDirection: "row-reverse", marginTop: 5 }}>
          <View style={{ flexDirection: "row-reverse", marginRight: 10 }}>
            <Text
              style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
            >
              مبلغ :
            </Text>
            <Text style={styles.itemNumber}>{item.Price.toLocaleString()}</Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text
              style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
            >
              مالیات :
            </Text>
            <Text style={styles.itemNumber}>
              {item.avarez.toLocaleString()}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: "row-reverse" }}>
          <Text
            style={[styles.item, { width: wp(15.2777), textAlign: "left" }]}
          >
            مبلغ کل:
          </Text>
          <Text style={styles.itemNumber}>
            {item.priceTotal.toLocaleString()}
          </Text>
        </View>
      </View>
    );
  };

  const InsertCustomersFromServer = async () => {
    console.log("InsertCustomersFromServer");
    dropCustomer();
    createTableCustomer();
    try {
      console.log(
        urlServer +
          `Invoice/getCustomers?dbName=${user.dbName}&userCode=${user.code}`
      );
      await axios
        .get(
          urlServer +
            `Invoice/getCustomers?dbName=${user.dbName}&userCode=${user.code}`
        )
        .then((response) => {
          console.log("*****************************************");
          console.log(response.data);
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
          InsertCustomersTourFromServer();
        })
        .catch((error) => {
          console.log("خطا : ", error);
          setLoadingRefresh(false);
          setErrorUpdateCustomers(true);
          setTimeout(() => {
            setErrorUpdateCustomers(false);
          }, 2000);
        })
        .finally(() => {});
    } catch (error) {
      console.log(error);
      setLoadingRefresh(false);
      setErrorUpdateCustomers(true);
      setTimeout(() => {
        setErrorUpdateCustomers(false);
      }, 2000);
    }
  };
  const InsertCustomersTourFromServer = async () => {
    dropCustomerTour();
    createTableCustomerTour();

    try {
      const curDay = moment().locale("fa").format("jYYYY/jMM/jDD");
      console.log(
        urlServer +
          `Invoice/getCustomersTour?dbName=${user.dbName}&userCode=${user.code}&date=${curDay}`
      );
      await axios
        .get(
          urlServer +
            `Invoice/getCustomersTour?dbName=${user.dbName}&userCode=${user.code}&date=${curDay}`
        )
        .then((response) => {
          console.log(response.data);
          response.data.map((item) => {
            insertCustomerTour(
              item.codeTafzil,
              item.title,
              item.address,
              item.tel,
              item.codeTabaghe,
              item.nameTabaghe
            );
          });

          setShowUpdateCustomers(true);
          setTimeout(() => {
            setLoadingRefresh(false);
            setShowUpdateCustomers(false);
          }, 2000);
        })
        .catch((error) => {
          console.log(error);
          setLoadingRefresh(false);

          setErrorUpdateCustomers(true);
          setTimeout(() => {
            setErrorUpdateCustomers(false);
          }, 2000);
        })
        .finally(() => {});
    } catch (error) {
      console.log(error);
      setErrorUpdateCustomers(true);
      setTimeout(() => {
        setErrorUpdateCustomers(false);
      }, 2000);
    }
  };
  const updateCustomersList = () => {
    setLoadingRefresh(true);

    InsertCustomersFromServer();
  };

  return (
    <View style={styles.container}>
      {newCustomer ? (
        <NewCustomer isFromNewOrder={true} onBack={handleBackFromNewCustomer} />
      ) : (
        <>
          <View style={styles.header}>
            <Ionicons
              name="arrow-back-circle-sharp"
              size={hp(4)}
              color="#DFD7BF"
              style={{ position: "absolute", top: hp(0.64), left: wp(2.83) }}
              onPress={() => navigation.goBack()}
            />
            <Ionicons
              onPress={() => {
                updateCustomersList();
              }}
              name="ios-refresh-circle-sharp"
              size={hp(4)}
              color="#DFD7BF"
              style={{ position: "absolute", top: hp(0.64), left: wp(9.639) }}
            />
            <AntDesign
              name="home"
              size={hp(4)}
              color="#DFD7BF"
              style={{ position: "absolute", top: hp(0.64), right: wp(2.83) }}
              onPress={() => navigation.navigate("Drawer")}
            />
            <View>
              <Text style={[styles.txtHeader]}>سفارش فروش </Text>
            </View>
            <View style={styles.headerInfo}>
              {/* <Text style={styles.txtHeaderInfo}>LAT:{order.lat}</Text>
          <Text style={styles.txtHeaderInfo}>LON:{order.lon}</Text> */}
              {isSentToServer && (
                <Text style={styles.txtHeaderInfoNumber}>
                  شماره سرور:{itemSend.ShomareInServer}
                </Text>
              )}

              <View style={styles.viewHeaderInfo}>
                <Text style={styles.txtHeaderInfo}>شماره :</Text>
                <Text style={styles.txtHeaderInfoNumber}>{order.shomare}</Text>
              </View>
              <View style={styles.viewHeaderInfo}>
                <Text style={styles.txtHeaderInfo}>تاریخ :</Text>
                <Text style={styles.txtHeaderInfoNumber}>{currentDate}</Text>
              </View>
            </View>
          </View>
          <View style={[styles.body]}>
            {loadingRefresh && <LoadingIndicator />}
            <View
              style={{
                marginBottom: 5,
                backgroundColor: "#393E46",
                padding: 5,
                borderRadius: 10,
              }}
            >
              <View
                style={{
                  flexDirection: "row-reverse",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flexDirection: "row-reverse" }}>
                  <Text style={styles.txtSearch}>کد مشتری</Text>
                  <TextInput
                    placeholder="کد مشتری "
                    style={styles.input}
                    value={tafzil.codeTafzil}
                  />
                  <TouchableOpacity
                    style={[
                      styles.btnSelect,
                      {
                        backgroundColor:
                          isSentToServer || isInsertedOrder
                            ? "#888"
                            : "#7BD3EA",
                      },
                    ]}
                    disabled={isInsertedOrder}
                    onPress={() => {
                      setIsCustomerModalVisible(true);
                      setListType("masir");
                    }}
                  >
                    <FontAwesome5
                      name="directions"
                      style={[styles.btnIcon, { color: "green" }]}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.btnSelect,
                      {
                        backgroundColor:
                          isSentToServer || isInsertedOrder
                            ? "#888"
                            : "#DED0B6",
                      },
                    ]}
                    disabled={isInsertedOrder}
                    onPress={() => {
                      setIsCustomerModalVisible(true);
                      setListType("All");
                    }}
                  >
                    <MaterialIcons
                      name="search"
                      style={[styles.btnIcon, { color: "#3559E0" }]}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[
                      styles.btnSelect,
                      {
                        backgroundColor:
                          isSentToServer || isInsertedOrder
                            ? "#888"
                            : "#9EC8B9",
                      },
                    ]}
                    disabled={isInsertedOrder}
                    onPress={() => setNewCustomer(true)}
                  >
                    <FontAwesome
                      name="user-plus"
                      style={[styles.btnIcon, { color: "#B80000" }]}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {tafzil.title !== "" ? (
                <View
                  style={{
                    flexDirection: "row-reverse",
                    marginTop: hp(0.64),
                  }}
                >
                  <Text style={[styles.txtSearch]}>عنوان مشتری</Text>
                  <Text style={styles.inputTafzil}>{tafzil.title}</Text>
                </View>
              ) : null}
              {tafzil.nameTabaghe !== "" ? (
                <View
                  style={{
                    flexDirection: "row-reverse",
                    marginTop: hp(0.64),
                  }}
                >
                  <Text style={[styles.txtSearch]}>گروه مشتری</Text>
                  <Text style={styles.inputTafzil}>{tafzil.nameTabaghe}</Text>
                </View>
              ) : null}
              <View
                style={{
                  flexDirection: "row-reverse",
                  marginTop: 5,
                  position: "relative",
                }}
              >
                <Text style={styles.txtSearch}>شرح </Text>
                <TextInput
                  placeholder="شرح"
                  style={[styles.input, { flex: 1, width: "80%" }]}
                  value={order.sharh}
                  onChangeText={handleSharhChange}
                  editable={!isSentToServer}
                />
                {isInsertedOrder ? (
                  <TouchableOpacity
                    style={{ position: "absolute", right: 3 }}
                    onPress={() => {
                      UpdateOrderSharh(order.sharh, order.shomare);
                      setShowUpdateNotify(true);
                      setTimeout(() => {
                        setShowUpdateNotify(false);
                      }, 2000);
                    }}
                  >
                    <AntDesign name="check" size={24} color="green" />
                  </TouchableOpacity>
                ) : null}
              </View>

              <View
                style={{
                  flexDirection: "row-reverse",
                  marginTop: 5,
                  position: "relative",
                }}
              >
                <Text style={styles.txtSearch}>سفارش دهنده </Text>
                <TextInput
                  placeholder="سفارش دهنده"
                  style={[styles.input, { flex: 1, width: "80%" }]}
                  value={order.orderingName}
                  onChangeText={handleOrderingNameChange}
                  editable={!isSentToServer}
                />
                {isInsertedOrder ? (
                  <TouchableOpacity
                    style={{
                      position: "absolute",
                      right: 3,
                    }}
                    onPress={() => {
                      UpdateOrderOrderingName(
                        order.orderingName,
                        order.shomare
                      );
                      setShowUpdateNotify(true);
                      setTimeout(() => {
                        setShowUpdateNotify(false);
                      }, 2000);
                    }}
                  >
                    <AntDesign
                      name="check"
                      size={24}
                      color="green"
                      style={{ height: "100%" }}
                    />
                  </TouchableOpacity>
                ) : null}
              </View>

              <View
                style={[
                  styles.viewBtnAdd,
                  {
                    flexDirection: "row-reverse",

                    justifyContent: "space-between",
                  },
                ]}
              >
                <TouchableOpacity
                  disabled={isSentToServer}
                  style={[
                    styles.btnAdd,

                    {
                      backgroundColor: isSentToServer
                        ? "#888"
                        : styles.btnAdd.backgroundColor,
                    },
                  ]}
                  onPress={() => {
                    if (tafzil.codeTafzil) setIsProductModalVisible(true);
                    else {
                      setShowNotify(true);
                      setTimeout(() => {
                        setShowNotify(false);
                      }, 2000);
                    }
                  }}
                >
                  <FontAwesome name="plus" size={wp(4.59)} color="#1A120B" />
                  <Text style={styles.textAdd}> اقلام جدید</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    backgroundColor: "#186F65",
                    borderRadius: 10,
                    paddingVertical: hp(1.283),
                    paddingHorizontal: wp(2.5463),
                    flexDirection: "row-reverse",
                  }}
                  onPress={() => {
                    if (tafzil.codeTafzil)
                      navigation.navigate("VisitProduct", { itemSend: tafzil });
                    else {
                      setShowNotify(true);
                      setTimeout(() => {
                        setShowNotify(false);
                      }, 2000);
                    }
                  }}
                >
                  <FontAwesome5
                    name="user-edit"
                    size={wp(4.59)}
                    color="black"
                  />
                  <Text style={[styles.textAdd, { color: "#fff" }]}>
                    ویزیت کالا
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={{
                    backgroundColor: "#EF4040",
                    borderRadius: 10,
                    paddingVertical: hp(1.283),
                    paddingHorizontal: wp(2.5463),
                    flexDirection: "row-reverse",
                  }}
                  onPress={() => {
                    navigation.navigate("NotOrdering", { itemSend: tafzil });
                  }}
                >
                  <MaterialCommunityIcons
                    name="basket-off"
                    size={wp(4.59)}
                    color="black"
                  />
                  <Text style={[styles.textAdd, { color: "#fff" }]}>
                    عدم سفارش
                  </Text>
                </TouchableOpacity>
              </View>
              {/* <Button
                title="test"
                onPress={() => {
                  console.log(order.orderingName);
                  getCurrentOrder(1, (items) => {
                    console.log("order form ", items);
                  });
                }}
              /> */}
              {/* <TouchableOpacity
            style={styles.btnAdd}
            onPress={() => {
              console.log();
              navigation.navigate("TestLocation");
            }}
          >
            <FontAwesome5 name="save" size={18} color="#1B6B93" />
            <Text style={[styles.textAdd, { color: "#fff" }]}>تست track</Text>
          </TouchableOpacity> */}
            </View>

            <FlatList data={state.orderList} renderItem={renderItem} />
          </View>
          <View style={styles.footer}>
            <View>
              <View style={{ flexDirection: "row-reverse" }}>
                <Text style={styles.txtFooter}>تعداد سطرها :</Text>
                <Text style={styles.txtFooterNumber}>
                  {state.orderList.length}
                </Text>
              </View>
            </View>

            <View style={{ flexDirection: "row-reverse" }}>
              <Text style={styles.txtFooter}>جمع مبلغ نهایی:</Text>
              <Text style={styles.txtFooterNumber}>
                {totalAllPrices.toLocaleString()}
              </Text>
            </View>
          </View>
        </>
      )}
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
          listType={listType}
        />
      </Modal>

      <Modal
        transparent={true}
        animationType="slide"
        visible={isProductModalVisible}
        onRequestClose={() => {
          goToProductModal(false);
        }}
      >
        {/* <ProductsListModalLocal
          shomare={order.shomare}
          changeModalVisible={goToProductModal}
          codeTafzil={tafzil.codeTafzil}
          title={tafzil.title}
          codeTabaghe={tafzil.codeTabaghe}
          nameTabaghe={tafzil.nameTabaghe}
          currentDate={currentDate}
          sharh={order.sharh}
          lat={order.lat}
          lon={order.lon}
          orderingName={order.orderingName}
        /> */}

        <ProductsListModalOnLine
          shomare={order.shomare}
          changeModalVisible={goToProductModal}
          codeTafzil={tafzil.codeTafzil}
          title={tafzil.title}
          codeTabaghe={tafzil.codeTabaghe}
          nameTabaghe={tafzil.nameTabaghe}
          currentDate={currentDate}
          sharh={order.sharh}
          lat={order.lat}
          lon={order.lon}
          orderingName={order.orderingName}
        />
      </Modal>

      {showNotify && (
        <ToastNotification
          type="warning"
          text1="توجه"
          text2="مشتری را انتخاب کنید "
        />
      )}
      {showUpdateNotify && (
        <ToastNotification
          type="check-circle"
          text1="توجه"
          text2="سفارش ویرایش گردید"
        />
      )}

      {showUpdateCustomers && (
        <ToastNotification
          type="check-circle"
          text1="توجه"
          text2="لیست مشتریان بروز رسانی گردید"
        />
      )}
      {errorUpdateCustomers && (
        <ToastNotification
          type="close"
          text1="توجه"
          text2="خطا در بروز رسانی لیست مشتریان"
        />
      )}
    </View>
  );
};

export default OrderOfline;

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    height: "100%",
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
  headerInfo: {
    backgroundColor: "#393E46",
    borderRadius: 5,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    width: "100%",
    justifyContent: "space-between",
    flexDirection: "row-reverse",
    marginTop: hp(1.283),
  },
  txtHeaderInfo: {
    fontFamily: "Vazir",
    color: "#ccc",
    fontSize: wp(3.0556),
  },
  txtHeaderInfoNumber: {
    fontFamily: "Yekan",
    color: "#ccc",
    fontSize: wp(3.0556),
  },
  viewHeaderInfo: {
    flexDirection: "row-reverse",
  },
  txtHeader: {
    color: "#fff",

    fontWeight: "500",
    fontSize: wp(3.85),
    fontFamily: "Vazir",
  },
  body: {
    backgroundColor: "#454545",
    marginTop: 5,
    //height: windowHeight - 200,
    flex: 1,
    width: "100%",

    borderRadius: 5,
  },
  footer: {
    marginTop: hp(0.64),
    backgroundColor: "#454545",
    paddingVertical: hp(1.283),
    borderRadius: 4,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(2.5463),
  },

  btnSelect: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#D8D9DA",
    width: wp(9),
    borderRadius: 5,
    marginRight: 5,
  },
  btnIcon: {
    fontSize: wp(4.59),
    color: "#000",
  },
  txtSearch: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: wp(3.0556),
    marginLeft: hp(0.64),
    width: wp(17.9),
    textAlign: "left",
    marginTop: hp(0.26),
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
    width: "80%",
    borderWidth: 1,
    borderColor: "#F49D1A",

    paddingVertical: hp(0.64),
    paddingHorizontal: wp(1.2731),

    borderRadius: 5,
    fontSize: wp(3.0556),
  },
  btnAdd: {
    backgroundColor: "#F29727",
    borderRadius: 10,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    flexDirection: "row-reverse",
  },
  textAdd: {
    fontFamily: "Vazir",
    color: "#1A120B",
    fontSize: wp(3.0556),
    marginRight: 2,
  },
  viewBtnAdd: {
    // width: "80%",
    justifyContent: "center",
    //backgroundColor: "blue",
    marginTop: hp(0.64),
  },
  item: {
    color: "#fff",
    fontFamily: "Vazir",
    fontSize: wp(3.0556),
  },
  itemNumber: {
    color: "#fff",
    fontFamily: "Yekan",
    fontSize: wp(3.0556),
  },
  viewBtnTedMeg: {
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
  },
  btnTedMeg: {
    width: wp(7.639),
    height: hp(3.85),
    fontSize: wp(3.15),
    textAlign: "center",
    fontSize: hp(2),
    fontFamily: "Yekan",
    backgroundColor: "#ccc",
  },
  addTedMeg: {
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    marginRight: wp(0.4),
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

    width: wp(7.639),
    height: hp(3.85),
    paddingTop: hp(0.64),
    textAlign: "center",
    fontSize: wp(3.15),
    backgroundColor: "#A5C9CA",
  },
  txtFooter: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: wp(3.0556),
  },
  txtFooterNumber: {
    color: "#ccc",
    fontFamily: "Yekan",
    fontSize: wp(3.0556),
  },
  btnSaveDeleteContainer: {
    flexDirection: "row-reverse",
    flex: 1,
    justifyContent: "flex-end",
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
    color: "#FF9800",
  },
  loadingText: {
    marginTop: hp(1.283),
    color: "#FF9800",
    fontFamily: "Vazir",
    fontSize: wp(3.074),
  },
});
