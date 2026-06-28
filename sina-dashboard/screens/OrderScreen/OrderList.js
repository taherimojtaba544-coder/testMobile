import { Alert, Modal, StyleSheet, Text, TextInput, View } from "react-native";
import React, { useEffect, useReducer, useState } from "react";
import { Dimensions } from "react-native";
import LottieView from "lottie-react-native";
import colors from "../../config/colors";
import {
  UpdateOrderToShomareServer,
  deleteOrderHeader,
  dropOrder,
  getAllOrderDet,
  getCurrentOrder,
  getOrders,
} from "../../config/database/OrderTable";
import { FlatList } from "react-native";

import {
  MaterialIcons,
  AntDesign,
  Entypo,
  MaterialCommunityIcons,
  Ionicons,
  Octicons,
  Feather,
} from "@expo/vector-icons";
import { TouchableOpacity } from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useurlContext } from "../../config/context/UrlContext";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Button } from "react-native";
import { getOneCustomer } from "../../config/localDatabase";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import {
  createTableLastStateOfOrder,
  dropLastStateOfOrder,
  getOrdersWithLastState,
  insertLastStateOfOrder,
} from "../../config/database/LastStateOfOrder";
import ToastNotification from "../../config/ToastNotification";
import { ActivityIndicator } from "react-native";

const { width, height } = Dimensions.get("window");
const HEIGHT_WINDOW = Dimensions.get("window").height;
const OrdersList = () => {
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>لطفا کمی صبر کنید...</Text>
    </View>
  );
  const [loadingRefresh, setLoadingRefresh] = useState(false);
  const { urlServer } = useurlContext();
  const navigation = useNavigation();

  const initialState = {
    loading: false,
    orderList: [],
    orderListFilterd: [],
    orderDet: [],
    error: null,
    selectedItems: [], // آیتم‌های انتخاب شده
    selectMode: false, // حالت انتخاب فعال است یا خیر؟
  };

  const [searchText, setSearchText] = useState("");

  const [placeHolderText, setPlaceHolderText] = useState({
    index: 1,
    textHolder: "جستجو بر اساس عنوان حساب",
  });
  const [isFocused, setIsFocused] = useState(false);
  const [showModalSort, setShowModalSort] = useState(false);
  const [showModalFilter, setShowModalFilter] = useState(false);
  const handleFocus = () => {
    setIsFocused(true);
  };
  const handleBlur = () => {
    setIsFocused(false);
  };
  const handleSearch = (text) => {
    if (text) {
      setSearchText(text);
      let filterData = [];
      if (placeHolderText.index == 1)
        filterData = state.orderList.filter(
          (dataItem) =>
            dataItem.TitleTafzil && dataItem.TitleTafzil.includes(text)
        );
      else if (placeHolderText.index == 2)
        filterData = state.orderList.filter(
          (dataItem) =>
            dataItem.CodeTafzil && dataItem.CodeTafzil.toString().includes(text)
        );
      else if (placeHolderText.index == 3) {
        filterData = state.orderList.filter(
          (dataItem) =>
            dataItem.Shomare && dataItem.Shomare.toString().includes(text)
        );
      } else if (placeHolderText.index == 4)
        filterData = state.orderList.filter(
          (dataItem) =>
            dataItem.DateInsert && dataItem.DateInsert.includes(text)
        );

      dispatch({ type: "filterData", payload: filterData });
    } else {
      dispatch({ type: "clearFilter", payload: state.orderList });
    }
    setSearchText(text);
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
          orderListFilterd: action.payload,
        };
      case "GET_ORDER_DET":
        return {
          ...state,
          loading: false,
          orderDet: action.payload,
        };
      case "GET_USERS_FAILURE":
        return {
          ...state,
          loading: false,
          error: action.payload,
        };
      case "DELETE_ORDER_REQUEST":
        return {
          ...state,
          loading: true,
          error: null,
        };
      case "DELETE_ORDER_SUCCESS":
        return {
          ...state,
          loading: false,
          orderList: state.orderList.filter(
            (item) => item.Shomare !== action.payload
          ),
          orderListFilterd: state.orderListFilterd.filter(
            (item) => item.Shomare !== action.payload
          ),
        };
      case "DELETE_ORDER_FAILURE":
        return {
          ...state,
          loading: false,
          error: action.payload,
        };
      case "selectMode":
        return {
          ...state,
          selectMode: action.payload,
          selectedItems: [],
        };
      case "SET_SELECTED_ITEMS":
        return {
          ...state,
          selectedItems: Array.from(action.payload),
        };
      case "REMOVE_SELECTED_ITEM":
        return {
          ...state,
          selectMode: false,
          selectedItems: [],
        };
      case "filterData":
        return {
          ...state,
          orderListFilterd: action.payload,
        };
      case "clearFilter":
        return {
          ...state,
          orderListFilterd: action.payload,
        };
      case "sortData":
        return {
          ...state,
          orderListFilterd: action.payload,
        };
      default:
        return state;
    }
  };
  const [state, dispatch] = useReducer(reducer, initialState);
  const [showUpdateNotify, setShowUpdateNotify] = useState(false);
  const getOrderList = () => {
    console.log("get order liste");
    try {
      dispatch({ type: "GET_USERS_REQUEST" });

      getOrdersWithLastState((items) => {
        dispatch({ type: "GET_USERS_SUCCESS", payload: items });
        console.log("order list of visitor =>>>>>>>>>>>>>", items);
        // Alert.alert("load ok");
      });
    } catch (error) {
      dispatch({ type: "GET_USERS_FAILURE", payload: error });
      //Alert.alert(error);
      console.log(error);
    }
  };
  const getLastStateOfOrder = async () => {
    setLoadingRefresh(true);
    dropLastStateOfOrder();
    createTableLastStateOfOrder();
    console.log("orderListFilterd======", state.orderListFilterd);
    //let item = [state.orderListFilterd.ShomareInServer];
    const numbers = [];
    const listOrderNotNull = state.orderListFilterd.filter(
      (order) => order.ShomareInServer !== null
    );

    for (let i = 0; i < listOrderNotNull.length; i++) {
      numbers.push(listOrderNotNull[i].ShomareInServer);
    }
    console.log("numberssssssssssssssssss", numbers);
    console.log("number");
    console.log(listOrderNotNull[0]?.ShomareInServer);
    console.log("number2");
    const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
    if (jsonValue !== null) {
      const object = JSON.parse(jsonValue);
      let db = object.dbName;
      let userCode = object.code;

      const response = await axios
        .post(
          urlServer + `Order/getLastStateOfOrdersByNum?dbName=${db}`,
          numbers
        )
        .then((res) => {
          console.log("resssssssssssssssssssssssssssssssssssss", res.data);
          res.data.map((item) => {
            insertLastStateOfOrder(item);
          });
          getOrdersWithLastState((items) => {
            dispatch({ type: "GET_USERS_SUCCESS", payload: items });
            console.log("%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%", items);
            setShowUpdateNotify(true);
            setTimeout(() => {
              setLoadingRefresh(false);
              setShowUpdateNotify(false);
            }, 2000);
          });
        })
        .catch((error) => {
          console.log(error);
          setLoadingRefresh(false);
        });
    }
  };
  const handleDeleteItem = (shomare) => {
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
            deleteOrderHeader(
              shomare,
              () => {
                // انجام عملیات حذف با موفقیت
                dispatch({ type: "DELETE_ORDER_SUCCESS", payload: shomare });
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
  const handleDeleteSelectedItem = () => {
    Alert.alert(
      "حذف آیتم",
      "آیا از حذف آیتم ها اطمینان دارید؟",
      [
        {
          text: "لغو",
          style: "cancel",
        },
        {
          text: "تایید",
          onPress: () => {
            state.selectedItems.forEach((shomare) => {
              deleteOrderHeader(
                shomare,
                () => {
                  // انجام عملیات حذف با موفقیت
                  dispatch({ type: "DELETE_ORDER_SUCCESS", payload: shomare });
                },
                (error) => {
                  dispatch({ type: "DELETE_ORDER_FAILURE", payload: error });
                  // انجام عملیات حذف با خطا مواجه شد
                  console.log("Error occurred while deleting the item:", error);
                }
              );
            });
            dispatch({ type: "REMOVE_SELECTED_ITEM" });
          },
        },
      ],
      { cancelable: true }
    );
  };

  const insertCustomerToServer = async (db, item) => {
    console.log("New Customerrrrrrrrr insertCustomerToServer:", item);
    const response = await axios
      .post(urlServer + `Order/insertNewCustomer?dbName=${db}`, item)
      .then((res) => {
        console.log("New Customerrrrrrrrr END");
      })
      .catch((error) => console.log(error));
  };
  const postNewCustomer = (db, codeTafzil) => {
    console.log("------------------------------------");
    getOneCustomer(codeTafzil, (item) => {
      console.log("New Customerrrrrrrrr:", item);
      insertCustomerToServer(db, item);
    });
  };

  const postOrders = async (item, index) => {
    console.log("******************************-------------", item);
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log("******************************-------------", db);
        console.log(urlServer + `Order/addOrderHead?dbName=${db}`, item);
        await axios
          .post(urlServer + `Order/addOrderHead?dbName=${db}`, item)
          .then((res) => {
            console.log("******************************");
            UpdateOrderToShomareServer(res.data, item.Shomare);
            const updatedData = [...state.orderListFilterd];
            updatedData[index].ShomareInServer = res.data;
            console.log("******************************", item);
            console.log("******************************", item.CodeTafzil);

            postOrdersDet(db, item.Shomare);
            postNewCustomer(db, item.CodeTafzil);
          });
      }
    } catch (error) {
      console.log("Error postOrders", error);
    } finally {
      setLoadingRefresh(false);
    }
  };
  const postOrdersDet = (db, shomare) => {
    try {
      //---------------------------------------------------------

      getCurrentOrder(shomare, (items) => {
        dispatch({ type: "GET_ORDER_DET", payload: items });
        insertToServerDet(items, db);
      });
    } catch (error) {
      console.error("Error postOrders1", error);
    } finally {
      dispatch({ type: "selectMode", payload: false });
    }
  };
  const postSelectedOrders = async () => {
    try {
      console.log("postSelectedOrders");
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      console.log("postSelectedOrders2");
      if (jsonValue !== null) {
        console.log("postSelectedOrders3");
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        //---------------------------------------------------------
        for (const shomare of state.selectedItems) {
          const copyOrderList = [...state.orderListFilterd];
          const orderFiltered = copyOrderList.find(
            (x) => x.Shomare === shomare
          );
          const index = copyOrderList.findIndex((x) => x.Shomare === shomare);
          console.log("postSelectedOrders4");
          console.log(urlServer + `Order/addOrderHead?dbName=${db}`);
          console.log("orderFiltered", orderFiltered);
          const response = await axios
            .post(urlServer + `Order/addOrderHead?dbName=${db}`, orderFiltered)
            .then((res) => {
              UpdateOrderToShomareServer(res.data, shomare);

              const updatedData = [...state.orderListFilterd];
              updatedData[index].ShomareInServer = res.data;
              console.log("orderFiltered", orderFiltered);
              postNewCustomer(db, orderFiltered.CodeTafzil);
            });
        }
        postSelectedOrdersDet(db);
        //getOrderList();
        //---------------------------------------------------------
      }
    } catch (error) {
      console.error("Error postSelectedOrders", error);
    } finally {
      dispatch({ type: "selectMode", payload: false });
    }
  };

  const insertToServerDet = async (items, db) => {
    console.log("items ==========================  >>>>>>>>>", items);
    console.log(urlServer + `Order/addOrderDet?dbName=${db}`);
    const response = await axios
      .post(urlServer + `Order/addOrderDet?dbName=${db}`, items)
      .then((res) => {});
  };
  const postSelectedOrdersDet = (db) => {
    try {
      //---------------------------------------------------------

      for (const shomare of state.selectedItems) {
        getCurrentOrder(shomare, (items) => {
          dispatch({ type: "GET_ORDER_DET", payload: items });
          insertToServerDet(items, db);
        });
      }
    } catch (error) {
      console.error("Error postSelectedOrders1", error);
    } finally {
      dispatch({ type: "selectMode", payload: false });
    }
  };

  useEffect(() => {
    /// console.log("useEffectuseEffectuseEffect");
    //getOrderList();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      // کدی که می‌خواهید هنگام ورود به صفحه اجرا شود
      console.log("Component focused");
      getOrderList();
      return () => {
        // کدی که می‌خواهید هنگام خروج از صفحه اجرا شود
        console.log("Component unfocused");
      };
    }, [])
  );

  const getOrder = (sh) => {
    console.log("getOrder", sh);
    getCurrentOrder(sh, (items) => {
      console.log("-----------------items", items);
    });
  };
  const resendCurrentOrder = async (currentOrder, index) => {
    setLoadingRefresh(true);
    console.log(index);
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        let userCode = object.code;
        console.log(
          urlServer +
            `Order/getResendableOrder?dbName=${db}&Num_a=${currentOrder.ShomareInServer}&
                      code_tafzili=${currentOrder.CodeTafzil}&code_bazaryab=${currentOrder.Codekarbar}`
        );
        await axios
          .get(
            urlServer +
              `Order/getResendableOrder?dbName=${db}&Num_a=${currentOrder.ShomareInServer}
               &code_tafzili=${currentOrder.CodeTafzil}&code_bazaryab=${currentOrder.Codekarbar}`
          )
          .then((response) => {
            let num = response.data;
            console.log(num);

            if (num) {
              setLoadingRefresh(false);
              Alert.alert("توجه", "این سفارش قبلا به سرور ارسال شده است");
            } else postOrders(currentOrder, index);
          })
          .catch((error) => {
            console.log("---------", error);
          });
      }
    } catch (error) {
      console.log("***********", error);
    }
  };

  const inputStyle = {
    ...styles.input,
    borderWidth: isFocused ? 2 : 0,
    backgroundColor: isFocused ? "#F2EAD3" : "#DFD7BF",
    borderColor: isFocused ? "gray" : "red",
    color: isFocused ? "blue" : "black",
  };
  const btnViewHandler = (index) => {
    if (index == 1)
      setPlaceHolderText({ index: 1, textHolder: "جستجو براساس عنوان حساب" });
    else if (index == 2)
      setPlaceHolderText({ index: 2, textHolder: "جستجو براساس کد حساب" });
    else if (index == 3)
      setPlaceHolderText({ index: 3, textHolder: "جستجو براساس شماره سفارش " });
    else if (index == 4)
      setPlaceHolderText({ index: 4, textHolder: "جستجو براساس تاریخ سفارش " });
  };
  const clearSearch = () => {
    setSearchText("");
    dispatch({ type: "clearFilter", payload: state.orderList });
  };
  const sortData = (index) => {
    let sortList = [];

    if (index == 1)
      sortList = state.orderListFilterd.sort((a, b) =>
        a.TitleTafzil > b.TitleTafzil ? 1 : -1
      );
    else if (index == 2)
      sortList = state.orderListFilterd.sort((a, b) =>
        b.TitleTafzil > a.TitleTafzil ? 1 : -1
      );
    else if (index == 3)
      sortList = state.orderListFilterd.sort((a, b) =>
        a.CodeTafzil > b.CodeTafzil ? 1 : -1
      );
    else if (index == 4)
      sortList = state.orderListFilterd.sort((a, b) =>
        b.CodeTafzil > a.CodeTafzil ? 1 : -1
      );
    else if (index == 5)
      sortList = state.orderListFilterd.sort((a, b) =>
        a.Shomare > b.Shomare ? 1 : -1
      );
    else if (index == 6)
      sortList = state.orderListFilterd.sort((a, b) =>
        b.Shomare > a.Shomare ? 1 : -1
      );
    if (index == 7)
      sortList = state.orderListFilterd.sort((a, b) =>
        a.DateInsert > b.DateInsert ? 1 : -1
      );
    else if (index == 8)
      sortList = state.orderListFilterd.sort((a, b) =>
        b.DateInsert > a.DateInsert ? 1 : -1
      );
    dispatch({ type: "sortData", payload: sortList });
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
              <Text Style={{ fontFamily: "Vazir", fontSize: 12 }}>
                لطفا نوع مرتب سازی را انتخاب کنید
              </Text>
              <View
                style={{
                  position: "absolute",
                  left: 5,
                  top: 5,
                }}
              >
                <AntDesign
                  name="close"
                  size={wp(6.1111)}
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
                size={wp(5.0926)}
                color="#000"
                style={styles.btnUpDown}
                onPress={() => {
                  sortData(1);
                  setShowModalSort(false);
                }}
              />
              <Feather
                name="arrow-up-circle"
                size={wp(5.0926)}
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
                <Text style={styles.txtModal}>کد حساب</Text>
              </TouchableOpacity>
              <Feather
                name="arrow-down-circle"
                size={wp(5.0926)}
                color="#000"
                style={[styles.btnUpDown]}
                onPress={() => {
                  sortData(3);
                  setShowModalSort(false);
                }}
              />
              <Feather
                name="arrow-up-circle"
                size={wp(5.0926)}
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
                <Text style={styles.txtModal}>شماره سفارش</Text>
              </TouchableOpacity>
              <Feather
                name="arrow-down-circle"
                size={wp(5.0926)}
                color="#000"
                style={[styles.btnUpDown]}
                onPress={() => {
                  sortData(5);
                  setShowModalSort(false);
                }}
              />
              <Feather
                name="arrow-up-circle"
                size={wp(5.0926)}
                color="#000"
                style={[styles.btnUpDown]}
                onPress={() => {
                  sortData(6);
                  setShowModalSort(false);
                }}
              />
            </View>
            <View style={[styles.viewBtnModalSort, { marginBottom: 10 }]}>
              <TouchableOpacity
                style={[styles.btnModalSort, { flexDirection: "row-reverse" }]}
              >
                <Text style={styles.txtModal}>تاریخ سفارش</Text>
              </TouchableOpacity>
              <Feather
                name="arrow-down-circle"
                size={wp(5.0926)}
                color="#000"
                style={[styles.btnUpDown]}
                onPress={() => {
                  sortData(7);
                  setShowModalSort(false);
                }}
              />
              <Feather
                name="arrow-up-circle"
                size={wp(5.0926)}
                color="#000"
                style={[styles.btnUpDown]}
                onPress={() => {
                  sortData(8);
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
              <Text style={styles.txtModal}>
                لطفا عنوان جستجو را انتخاب کنید
              </Text>
              <View
                style={{
                  position: "absolute",
                  left: 5,
                  top: 5,
                }}
              >
                <AntDesign
                  name="close"
                  size={wp(6.1111)}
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
              style={[styles.btnModal]}
              onPress={() => {
                btnViewHandler(3);
                setShowModalFilter(false);
              }}
            >
              <Text style={styles.txtModal}>شماره سفارش</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnModal, { marginBottom: 10 }]}
              onPress={() => {
                btnViewHandler(4);
                setShowModalFilter(false);
              }}
            >
              <Text style={styles.txtModal}>تاریخ سفارش</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };
  const orderNotSendLength = state.orderListFilterd.filter(
    (item) => item.Send === 0 || item.Send === null || item.Send === undefined
  ).length;

  const totalAllPrices = state.orderListFilterd.reduce(
    (sum, item) => sum + item.priceTotal,
    0
  );
  const renderItem = ({ item, index }) => {
    const isSelected = state.selectedItems.includes(item.Shomare);

    const isSentToServer = !!item.ShomareInServer && item.ShomareInServer !== 0; // Convert ShomareInServer to a boolean

    // const isSelected = state.selectedItems.some((subArray) =>
    //   subArray.includes(item.Shomare)
    // );

    return (
      <TouchableOpacity
        disabled={isSentToServer}
        style={styles.itemContainer}
        onLongPress={() => {
          if (!state.selectMode) {
            dispatch({ type: "selectMode", payload: true });
          }
        }}
        onPress={() => {
          if (state.selectMode) {
            if (isSelected) {
              // Remove item from selectedItems
              const updatedSelectedItems = state.selectedItems.filter(
                (x) => x !== item.Shomare
              );
              dispatch({
                type: "SET_SELECTED_ITEMS",
                payload: updatedSelectedItems,
              });
            } else {
              // Add item to selectedItems
              const updatedSelectedItems = [
                ...state.selectedItems,
                item.Shomare,
              ];
              dispatch({
                type: "SET_SELECTED_ITEMS",
                payload: updatedSelectedItems,
              });
            }
          }
        }}
      >
        <View style={[styles.viewRow, { justifyContent: "space-between" }]}>
          {state.selectMode && !isSelected && !isSentToServer && (
            <Entypo name="circle" size={wp(5.0926)} color="#ccc" />
          )}
          {state.selectMode && isSelected && (
            <AntDesign name="checkcircleo" size={wp(6.1111)} color="#F49D1A" />
          )}
          <View style={styles.viewRow}>
            <Text style={styles.itemHeaderTxt}>شماره :</Text>
            <Text style={styles.itemTxtNumber}>{item.Shomare}</Text>
          </View>

          <View style={styles.viewRow}>
            <Text style={styles.itemHeaderTxt}>تاریخ :</Text>
            <Text style={styles.itemTxtNumber}>{item.DateInsert}</Text>
          </View>
          <View style={styles.viewRow}>
            <Text style={styles.itemHeaderTxt}>مبلغ نهایی :</Text>
            <Text style={styles.itemTxtNumber}>
              {item.priceTotal.toLocaleString()}
            </Text>
          </View>
        </View>
        <View style={styles.viewRow}>
          <Text style={styles.itemHeaderTxt}> مشتری:</Text>
          <Text style={styles.itemTxtNumber}>({item.CodeTafzil}) </Text>
          <Text style={styles.itemTxt}> {item.TitleTafzil}</Text>
        </View>

        <View style={styles.viewRow}>
          <Text style={styles.itemHeaderTxt}> شرح:</Text>

          <Text style={styles.itemTxt}> {item.Sharh}</Text>
        </View>
        <View style={styles.viewRow}>
          <View style={[styles.viewRow, { width: "40%" }]}>
            <Text style={styles.itemHeaderTxt}> سفارش دهنده:</Text>
            <Text style={styles.itemTxt}> {item.OrderingName}</Text>
          </View>
          <View style={[styles.viewRow, { width: "60%" }]}>
            <Text style={styles.itemHeaderTxt}> نحوه تسویه:</Text>
            <Text style={styles.itemTxt}> {item.nameNahveT}</Text>
          </View>
        </View>

        <View style={styles.resultContainer}>
          <View
            style={{
              flexDirection: "row-reverse",
              justifyContent: "space-between",
            }}
          >
            <View style={styles.resultItem}>
              <Text style={styles.itemResultTxt}> شماره درخواست</Text>
              <Text style={[styles.itemTxt, { fontFamily: "Yekan" }]}>
                {item.ShomareInServer ? (
                  <Text style={[styles.itemTxt, { fontFamily: "Yekan" }]}>
                    {item.ShomareInServer}
                  </Text>
                ) : (
                  <Ionicons
                    name="remove-circle"
                    size={hp(3.0726)}
                    color="#ccc"
                  />
                )}
              </Text>
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.itemResultTxt}> تایید سرپرست</Text>

              {item.TaeedSarparast == 1 ? (
                <Ionicons
                  name="checkmark-circle"
                  size={hp(3.0726)}
                  color="#4db6ac"
                />
              ) : item.TaeedSarparast == 2 ? (
                <Ionicons
                  name="close-circle"
                  size={hp(3.0726)}
                  color="#FA7070"
                />
              ) : (
                <Ionicons name="remove-circle" size={hp(3.0726)} color="#ccc" />
              )}
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.itemResultTxt}> تایید مدیر فروش</Text>

              {item.TaeedModirFroosh == 1 ? (
                <Ionicons
                  name="checkmark-circle"
                  size={hp(3.0726)}
                  color="#4db6ac"
                />
              ) : item.TaeedModirFroosh == 2 ? (
                <Ionicons
                  name="close-circle"
                  size={hp(3.0726)}
                  color="#FA7070"
                />
              ) : (
                <Ionicons name="remove-circle" size={hp(3.0726)} color="#ccc" />
              )}
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.itemResultTxt}> شماره فاکتور</Text>
              {item.InvoiceNumber ? (
                <Text style={[styles.itemTxt, { fontFamily: "Yekan" }]}>
                  {item.InvoiceNumber}
                </Text>
              ) : (
                <Ionicons name="remove-circle" size={hp(3.0726)} color="#ccc" />
              )}
            </View>
          </View>
          {item.tozihat ? (
            <Text
              numberOfLines={2}
              style={{ color: "#FA7070", fontFamily: "Vazir", fontSize: 16 }}
            >
              توضیحات : {item.tozihat}
            </Text>
          ) : (
            <></>
          )}
        </View>

        <View style={[styles.viewRow, { marginTop: 5 }]}>
          {item.ShomareInServer ? (
            <View
              style={{
                flexDirection: "row-reverse",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 5,
                borderWidth: 1,
                paddingHorizontal: 5,
                borderColor: "#FFF6E0",
              }}
            >
              <LottieView
                source={require("../../assets/Jsons/check1.json")}
                autoPlay
                loop={false} // اجرای انیمیشن بدون حالت لوپ
                style={{ width: wp(9.1666), height: hp(4.6089) }}
                speed={4}
              />
              {/* <MaterialCommunityIcons
                name="check-decagram"
                size={32}
                color="green"
              /> */}
              <Text style={styles.txtBtn}>ارسال شده</Text>
            </View>
          ) : (
            <TouchableOpacity
              style={[
                styles.btn,
                {
                  backgroundColor: "#1D5D9B",
                },
              ]}
              onPress={() => {
                postOrders(item, index);
              }}
            >
              <MaterialCommunityIcons
                name="database-import-outline"
                size={wp(4.59)}
                color="#ccc"
              />
              <Text style={[styles.txtBtn, { marginRight: 10, color: "#ccc" }]}>
                ارسال به سرور
              </Text>
            </TouchableOpacity>
          )}

          <View
            style={[styles.viewRow, { justifyContent: "flex-end", flex: 1 }]}
          >
            <TouchableOpacity
              style={[
                styles.btn,
                {
                  backgroundColor: !isSentToServer
                    ? colors.disabled
                    : "#31AA75",
                },
              ]}
              onPress={() => resendCurrentOrder(item, index)}
              disabled={!isSentToServer}
            >
              <MaterialIcons name="preview" size={wp(4.59)} color="#FFF6E0" />
              <Text style={styles.txtBtn}>ارسال مجدد </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.btn}
              onPress={() => {
                navigation.navigate("Order", { itemSend: item });
              }}
            >
              <MaterialIcons name="preview" size={wp(4.59)} color="#FFF6E0" />
              <Text style={styles.txtBtn}>مشاهده</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.btn,
                {
                  backgroundColor: isSentToServer ? colors.disabled : "#DA1212",
                },
              ]}
              onPress={() => handleDeleteItem(item.Shomare)}
              disabled={isSentToServer}
            >
              <AntDesign name="delete" size={wp(4.59)} color="#FFF6E0" />
              <Text style={styles.txtBtn}> حذف </Text>
            </TouchableOpacity>
            {/* <Button title="Get Order" onPress={() => getOrder(item.Shomare)} /> */}
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* <Text style={{ color: "#fff" }}>{height}</Text>
      <Text style={{ color: "#fff" }}>{width}</Text>
      <Text style={{ color: "#fff" }}>hp:{(36 * 100) / height}</Text>
      <Text style={{ color: "#fff" }}>wp:{(36 * 100) / width}</Text>
      <Text style={{ color: "#fff" }}>{hp(4.6089)}</Text>
      <Text style={{ color: "#fff" }}>{wp(9.1666)}</Text> */}
      {/* <Button
        title="get order list"
        onPress={() => {
          console.log("________________________________________");
          console.log("orderList:", state.orderList);
        }}
      />
      <Button
        title="get  orderListFilterd"
        onPress={() => {
          console.log("________________________________________");
          console.log("orderListFilterd:", state.orderListFilterd);
        }}
      /> */}
      <ModalFilter />
      <ModalSort />
      <View style={styles.header}>
        {/* <Button
          title="getCurrentOrder"
          onPress={() =>
            getCurrentOrder(2, (items) => {
              console.log("$$$$$$$$$$", items);
            })
          }
        /> */}

        <Text style={styles.txtHeader}>لیست سفارشات</Text>

        <Ionicons
          name="arrow-back-circle-sharp"
          size={wp(7.1296)}
          color="#DFD7BF"
          style={{ position: "absolute", top: hp(0.64), left: wp(2.5463) }}
          onPress={() => navigation.goBack()}
        />

        <Ionicons
          onPress={() => {
            getLastStateOfOrder();
          }}
          name="ios-refresh-circle-sharp"
          size={wp(7.1296)}
          color="#DFD7BF"
          style={{ position: "absolute", top: hp(0.64), left: wp(9.639) }}
        />

        <TouchableOpacity
          onPress={() => {
            navigation.navigate("Order", { itemSend: [] });
          }}
          style={{
            position: "absolute",
            top: hp(1.0242),
            right: wp(2.5463),
            backgroundColor: "#0A6EBD",
            paddingVertical: hp(0.26),
            paddingHorizontal: wp(0.51),
            borderRadius: 5,
            justifyContent: "center",
            alignItems: "center",
            flexDirection: "row-reverse",
          }}
        >
          <Ionicons name="add-sharp" size={wp(3.6)} color="#fff" />
          <Text
            style={{
              fontFamily: "Vazir",
              fontSize: hp(1.5363),
              color: "#fff",
              fontSize: hp(1.8),
            }}
          >
            سفارش جدید
          </Text>
        </TouchableOpacity>
        {/* <Button
          title="drop order list"
          onPress={() => {
            dropOrder();
            dropLastStateOfOrder();
          }}
        /> */}

        <View
          style={{
            flexDirection: "row-reverse",
            paddingRight: wp(3.85),
            paddingLeft: wp(3.85),

            marginTop: hp(1.283),
          }}
        >
          <View
            style={{
              flexDirection: "row-reverse",
              position: "relative",
              alignItems: "center",
              width: "82%",
            }}
          >
            <Octicons
              name="search"
              size={wp(6.1111)}
              color="#898121"
              style={{
                position: "absolute",
                top: hp(1.0242),
                left: wp(1.6),
                zIndex: 10,
              }}
            />
            {searchText ? (
              <Octicons
                name="x"
                size={wp(6.1111)}
                color="#898121"
                style={{
                  position: "absolute",
                  top: hp(1.0242),
                  right: wp(2.037),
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
            size={wp(6.1111)}
            color="#DFD7BF"
            style={{
              paddingVertical: hp(1.283),
              paddingHorizontal: wp(2.5463),
            }}
            onPress={() => {
              setShowModalFilter(true);
            }}
          />
          <MaterialIcons
            name="sort"
            size={wp(6.1111)}
            color="#DFD7BF"
            style={{
              paddingVertical: hp(1.283),
              paddingHorizontal: wp(2.5463),
            }}
            onPress={() => {
              setShowModalSort(true);
            }}
          />
        </View>

        {state.selectMode && (
          <View style={styles.boxSelectHead}>
            <View style={styles.boxDelete}>
              <AntDesign
                name="close"
                size={wp(4.59)}
                color="#FFF6E0"
                onPress={() => {
                  dispatch({ type: "selectMode", payload: false });
                }}
              />
              <Text style={styles.boxDeleteItem}>
                {state.selectedItems.length}
              </Text>
              <MaterialIcons
                name="delete-outline"
                size={wp(4.59)}
                color="#FFF6E0"
                onPress={() => {
                  handleDeleteSelectedItem();
                }}
              />
            </View>
            <TouchableOpacity
              style={{
                flexDirection: "row-reverse",
                borderWidth: 1,
                borderColor: "#FFF6E0",
                borderRadius: 5,
                paddingHorizontal: wp(1.2731),
              }}
              onPress={() => {
                postSelectedOrders();
              }}
            >
              <MaterialCommunityIcons
                name="database-import-outline"
                size={wp(4.59)}
                color="#FFF6E0"
              />
              <Text
                style={[styles.txtBtn, { marginRight: 5, color: "#FFF6E0" }]}
              >
                ارسال به سرور
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      <View style={styles.body}>
        {loadingRefresh ? <LoadingIndicator /> : <></>}

        <FlatList
          data={state.orderListFilterd}
          renderItem={renderItem}
          keyExtractor={(item) => item.Shomare.toString()} // استفاده از Id به عنوان کلید هر آیتم
        />
      </View>

      <View style={styles.footer}>
        <View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.txtFooter}>تعداد سفارشات :</Text>
            <Text style={styles.txtFooterNumber}>
              {state.orderListFilterd.length}
            </Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.txtFooter}>تعداد سفارشات ارسال نشده :</Text>
            <Text style={styles.txtFooterNumber}>{orderNotSendLength}</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.txtFooter}>جمع مبلغ نهایی:</Text>
          <Text style={styles.txtFooterNumber}>
            {totalAllPrices.toLocaleString()}
          </Text>
        </View>
      </View>
      {showUpdateNotify && (
        <ToastNotification
          type="check-circle"
          text1="توجه"
          text2="لیست سفارشات به روز رسانی شد"
        />
      )}
    </View>
  );
};

export default OrdersList;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    backgroundColor: colors.primary,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
  },
  header: {
    alignItems: "center",
    backgroundColor: "#454545",
    paddingVertical: hp(1.283),
    borderRadius: 4,
  },
  body: {
    flex: 1,

    backgroundColor: "#454545",
    marginVertical: hp(1.283),
    borderRadius: 10,
  },
  footer: {
    backgroundColor: "#454545",

    borderRadius: 4,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
  },
  txtHeader: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: hp(2),
  },
  itemContainer: {
    backgroundColor: "#4D4646",
    paddingVertical: hp(0.64),
    paddingHorizontal: wp(1.2731),
    marginTop: hp(0.5121),
    borderRadius: 5,
    borderColor: "#F49D1A",
    borderWidth: 1,
  },
  itemHeaderTxt: { color: "#ccc", fontSize: wp(3.0556), fontFamily: "Vazir" },
  itemResultTxt: {
    color: "#ccc",
    fontSize: wp(3.0556),
    fontFamily: "Vazir",
    borderBottomWidth: 0.5,
    borderColor: "#6C5F5B",
    paddingBottom: 5,
    marginBottom: 5,
  },
  resultContainer: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "#6C5F5B",
  },
  resultItem: {
    alignItems: "center",
  },
  itemTxt: { color: "#ccc", fontSize: wp(3.0556), fontFamily: "Vazir" },
  itemTxtNumber: { color: "#ccc", fontSize: wp(3.0556), fontFamily: "Yekan" },
  viewRow: { flexDirection: "row-reverse" },
  btn: {
    flexDirection: "row-reverse",
    borderRadius: 5,
    backgroundColor: "#e67e22",
    marginRight: wp(1.2731),
    paddingVertical: hp(0.64),
    paddingHorizontal: wp(1.2731),
    alignItems: "center",
  },
  txtBtn: {
    fontFamily: "Vazir",
    fontSize: wp(3.0556),
    color: "#FFF6E0",
  },
  boxDelete: { flexDirection: "row-reverse" },
  boxSelectHead: {
    backgroundColor: "#61677A",
    width: "90%",
    borderRadius: 5,
    flexDirection: "row-reverse",
    padding: 5,
    alignItems: "center",
    justifyContent: "space-between",
  },
  boxDeleteItem: {
    color: "#FFF6E0",
    fontFamily: "Yekan",
    fontSize: 16,
    marginTop: -2,
    marginRight: 5,
    marginLeft: 15,
  },
  input: {
    width: "100%",
    paddingVertical: hp(0.8),
    paddingHorizontal: wp(1.2731),
    paddingRight: wp(8.148),
    fontSize: wp(3.4),
    textAlign: "right",
    color: colors.black,
    backgroundColor: "#DFD7BF",
    borderRadius: 8,
    marginBottom: hp(1.94),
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
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    backgroundColor: "#F29727",
    marginTop: hp(1.283),
    borderRadius: 10,
  },
  btnModalSort: {
    width: "50%",
    alignItems: "center",
    justifyContent: "center",
    padding: 5,
    backgroundColor: "#F29727",
    marginTop: 5,
    marginRight: 5,
    borderRadius: 10,
  },
  btnUpDown: {
    paddingVertical: hp(0.64),
    paddingHorizontal: wp(1.2713),
    marginTop: hp(0.64),
    marginRight: wp(0.8),
    borderRadius: 10,
    backgroundColor: "#F29727",
  },
  txtModal: {
    fontFamily: "Vazir",
    fontSize: wp(3.0556),
  },
  viewBtnModalSort: {
    flexDirection: "row-reverse",
  },
  headerModal: {
    fontFamily: "Vazir",
    fontSize: wp(3.0556),

    marginTop: hp(1.283),
    marginBottom: hp(1.283),
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    width: "95%",
    borderBottomWidth: 2,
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
