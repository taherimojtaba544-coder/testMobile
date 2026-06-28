import {
  Alert,
  BackHandler,
  Button,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useReducer, useState } from "react";
import colors from "../../config/colors";

import axios from "axios";
import { useFocusEffect, useNavigation } from "@react-navigation/native";

import AsyncStorage from "@react-native-async-storage/async-storage";

import {
  AntDesign,
  Octicons,
  MaterialIcons,
  Ionicons,
  Feather,
} from "@expo/vector-icons";
import { Modal } from "react-native";
import { useurlContext } from "../../config/context/UrlContext";
import { ActivityIndicator } from "react-native";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";

const BargashtFroosh = () => {
  const { urlServer } = useurlContext();
  const navigation = useNavigation();

  const [showModalFilter, setShowModalFilter] = useState(false);
  const [showModalSort, setShowModalSort] = useState(false);

  const [dbName, setDbName] = useState("");
  const initialState = {
    loading: false,
    dataItem: [],
    dataItemFilterd: [],
    error: null,
    canLoadData: true,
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
          dataItem: action.payload,
          dataItemFilterd: action.payload,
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
          dataItemFilterd: action.payload,
        };
      case "clearFilter":
        return {
          ...state,
          dataItemFilterd: action.payload,
        };
      case "sortData":
        return {
          ...state,
          dataItemFilterd: action.payload,
        };
      case "canLoadData":
        return {
          ...state,
          canLoadData: action.payload,
        };
      case "clearData":
        return {
          ...state,
          dataItemFilterd: [],
          dataItem: [],
        };
      default:
        return state;
    }
  };
  const [state, dispatch] = useReducer(reducer, initialState);
  const getBarFroosh = async () => {
    try {
      dispatch({ type: "GET_USERS_REQUEST" });
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        let userCode = object.code;

        console.log(
          urlServer + `Factor/getBarFroosh?dbName=${db}&userCode=${userCode}`
        );
        await axios
          .get(
            urlServer + `Factor/getBarFroosh?dbName=${db}&userCode=${userCode}`
          )
          .then((response) => {
            dispatch({ type: "GET_USERS_SUCCESS", payload: response.data });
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
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );
  useFocusEffect(
    React.useCallback(() => {
      console.log("Screen is focused(canLoadData)", state.canLoadData);
      if (state.canLoadData) {
        getBarFroosh();
        console.log("data load");
      }
      return () => {
        console.log("Screen is Unfocused(canLoadData)", state.canLoadData);
      };
    }, [state.canLoadData])
  );
  useEffect(() => {
    const backAction = () => {
      dispatch({ type: "canLoadData", payload: true });
      dispatch({ type: "clearData" });

      console.log(
        "clear data and Screen is Unfocused(canLoadData)",
        state.canLoadData
      );
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  const sortData = (index) => {
    let sortList = [];

    if (index == 1)
      sortList = state.dataItemFilterd.sort((a, b) => (a.num > b.num ? 1 : -1));
    else if (index == 2)
      sortList = state.dataItemFilterd.sort((a, b) => (b.num > a.num ? 1 : -1));
    else if (index == 3)
      sortList = state.dataItemFilterd.sort((a, b) =>
        a.date_insert > b.date_insert ? 1 : -1
      );
    else if (index == 4)
      sortList = state.dataItemFilterd.sort((a, b) =>
        b.date_insert > a.date_insert ? 1 : -1
      );
    dispatch({ type: "sortData", payload: sortList });
    console.log(
      "**************************************************************************************"
    );
    console.log("sort list", sortList);
  };
  const calculateSum = (obj) => {
    let sumOfMab = 0;
    for (let i = 0; i < obj.length; i++) {
      sumOfMab += obj[i].totalPrice;
    }
    return sumOfMab;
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
                <Text style={styles.txtModal}>شماره برگشت از فروش </Text>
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
                <Text style={styles.txtModal}>تاریخ برگشتی </Text>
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
  const NavigateToBody = (item) => {};
  const renderItem = ({ item }) => {
    return (
      <View style={styles.item}>
        <TouchableOpacity
          onPress={() => {
            dispatch({ type: "canLoadData", payload: false });
            console.log("jjjjjjjjjjjjj12", state.canLoadData);
            navigation.navigate("BarFrooshBody", {
              num: item.num,
              date_insert: item.date_insert,
              code_Tafzili: item.code_Tafzili,
              title: item.title,
              description: item.description,
              address: item.address,
              tel: item.tel,
              totalPrice: item.totalPrice,
            });
          }}
        >
          <View
            style={{
              flexDirection: "row-reverse",
              justifyContent: "space-between",
            }}
          >
            <View style={styles.itemcontainer}>
              <Text style={styles.itemTextTitle}>شماره برگشتی :</Text>
              <Text style={styles.itemTextNumber}>{item.num}</Text>
            </View>
            <View style={styles.itemcontainer}>
              <Text style={styles.itemTextTitle}>تاریخ :</Text>
              <Text style={styles.itemTextNumber}>{item.date_insert}</Text>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row-reverse",
              justifyContent: "space-between",
            }}
          >
            <View style={styles.itemcontainer}>
              <Text style={styles.itemTextTitle}>شماره فاکتور :</Text>
              <Text style={styles.itemTextNumber}>{item.num_Factor}</Text>
            </View>
            <View style={styles.itemcontainer}>
              <Text style={styles.itemTextTitle}>علت مرجوعی :</Text>
              <Text style={styles.itemText}>{item.elateMarjoo}</Text>
            </View>
          </View>
          <View style={styles.itemcontainer}>
            <Text style={styles.itemTextTitle}>کد مشتری :</Text>
            <Text style={styles.itemTextNumber}>{item.code_Tafzili}</Text>
          </View>
          <View style={styles.itemcontainer}>
            <Text style={styles.itemTextTitle}>عنوان مشتری :</Text>
            <Text style={styles.itemText}>{item.title}</Text>
          </View>
          <View style={styles.itemcontainer}>
            <Text style={styles.itemTextTitle}>آدرس مشتری :</Text>
            <Text style={styles.itemText}>{item.address}</Text>
          </View>
          {/* <View style={styles.itemcontainer}>
            <Text style={styles.itemTextTitle}> تلفن تماس :</Text>
            <Text style={styles.itemTextNumber}>{item.tel}</Text>
          </View> */}
          <View style={styles.itemcontainer}>
            <Text style={styles.itemTextTitle}> بازاریاب :</Text>
            <Text style={styles.itemText}>{item.visitorName}</Text>
          </View>

          <View style={styles.itemcontainer}>
            <Text style={styles.itemTextTitle}> توضیحات :</Text>
            <Text style={styles.itemText}>{item.description}</Text>
          </View>
          <View style={styles.itemcontainer}>
            <Text style={styles.itemTextTitle}> مبلغ برگشت از فروش :</Text>
            <Text
              style={[
                styles.itemTextNumber,
                { fontSize: 16, color: "#E7B10A" },
              ]}
            >
              {item.totalPrice.toLocaleString()}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ModalSort />

      <View style={styles.header}>
        <View
          style={{
            flexDirection: "row-reverse",
            marginTop: 10,
            flex: 1,
          }}
        >
          <MaterialIcons
            name="sort"
            size={24}
            color="#DFD7BF"
            onPress={() => {
              setShowModalSort(true);
            }}
            style={{ padding: 3 }}
          />
          <Octicons
            name="search"
            size={24}
            color="#DFD7BF"
            style={{ padding: 3 }}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.txtHeader]}>لیست برگشت از فروش</Text>
        </View>
        <View style={{ flex: 1, marginTop: 8 }}>
          <Ionicons
            name="arrow-back-circle-sharp"
            size={32}
            color="#DFD7BF"
            onPress={() => {
              navigation.goBack();
              dispatch({ type: "canLoadData", payload: true });
              dispatch({ type: "clearData" });
            }}
          />
        </View>
      </View>
      <View style={styles.body}>
        {state.loading ? (
          <LoadingIndicator />
        ) : state.error ? (
          <Text style={{ color: "#FFF" }}>خطا در عملیات گزارش گیری</Text>
        ) : (
          <FlatList data={state.dataItemFilterd} renderItem={renderItem} />
        )}
      </View>
      <View style={styles.footer}>
        <View style={{ flexDirection: "row-reverse" }}>
          <Text
            style={{
              fontFamily: "Vazir",
              fontSize: 14,
              color: "#fff",
              marginLeft: 5,
            }}
          >
            جمع برگشت از فروش :
          </Text>
          <Text style={styles.itemTextSum}>
            {calculateSum(state.dataItemFilterd).toLocaleString()}
          </Text>
        </View>

        <View style={{ flexDirection: "row-reverse" }}>
          <Text
            style={{
              fontFamily: "Vazir",
              fontSize: 14,
              color: "#fff",
              marginLeft: 5,
            }}
          >
            تعداد برگشت از فروش :
          </Text>
          <Text style={styles.itemTextSum}>
            {state.dataItemFilterd.length.toLocaleString()}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default BargashtFroosh;

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    padding: 10,
    height: "100%",
  },
  header: {
    backgroundColor: "#454545",
    padding: 15,
    flex: 1,
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 4,
    flexDirection: "row-reverse",
  },
  txtHeader: {
    color: "#fff",

    fontWeight: "500",
    fontSize: 13,
    fontFamily: "Vazir",
  },
  body: {
    backgroundColor: "#454545",
    padding: 10,
    marginTop: 5,
    //height: windowHeight - 200,
    flex: 12,
    width: "100%",

    borderRadius: 4,
  },
  footer: {
    backgroundColor: "#454545",
    padding: 15,
    marginTop: 5,

    flex: 1,
    width: "100%",

    borderRadius: 4,
  },
  item: {
    backgroundColor: "#4D4D4D",
    padding: 10,
    borderRadius: 5,
    marginBottom: 5,
    //borderColor: "#675D50",
    borderColor: "#B7C9F2",
    borderWidth: 1,
  },
  itemText: {
    color: "#ccc",
    fontFamily: "Vazir",
  },
  itemTextNumber: {
    color: "#ccc",
    fontFamily: "Yekan",
  },
  itemTextSum: {
    color: "#FF6000",
    fontFamily: "Yekan",
    fontSize: 16,
  },
  itemcontainer: {
    flexDirection: "row-reverse",
  },
  itemTextTitle: {
    color: "#fff",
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
