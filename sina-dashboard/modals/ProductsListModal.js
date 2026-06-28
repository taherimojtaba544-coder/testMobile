import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  Animated,
  TextInput,
} from "react-native";
import React, { useEffect, useReducer, useState } from "react";
import colors from "../config/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";

import axios from "axios";
import { Octicons } from "@expo/vector-icons";
import { useurlContext } from "../config/context/UrlContext";

const ProductsListModal = (props) => {
  const { urlServer } = useurlContext();
  closeModal = (bool) => {
    console.log("////////////////", bool);
    props.changeModalVisible(bool);
  };
  const selectProduct = (codeProduct) => {
    console.log("codeProduct:::", codeProduct);
    props.getCodeProduct(codeProduct);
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
  const handleSearch = (text) => {
    console.log("-----------------------------:::", text);
    if (text) {
      setSearchText(text);
      const filterData = state.listProduct.filter((dataItem) =>
        dataItem.name_product.includes(text)
      );
      dispatch({ type: "filterData", payload: filterData });
      console.log("filterData::::", state.filterListProduct);
      console.log(filterData);
    } else {
      dispatch({ type: "clearFilter", payload: state.listProduct });
    }
    setSearchText(text);
  };

  const initialState = {
    loading: false,
    listProduct: [],
    filterListProduct: [],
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
      default:
        return state;
    }
  };
  const [state, dispatch] = useReducer(reducer, initialState);
  const getProductList = async () => {
    try {
      dispatch({ type: "GET_USERS_REQUEST" });
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;

        console.log(urlServer + `Product/getProductList?dbName=${db}`);
        await axios
          .get(urlServer + `Product/getProductList?dbName=${db}`)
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
    getProductList();
  }, []);
  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={{
          borderRadius: 5,
          borderWidth: 1,
          borderColor: "#4F709C",
          marginBottom: 5,
          padding: 10,
        }}
        onPress={() => {
          console.log("item.code_product::", item.code_product);
          selectProduct(item.code_product.toString());

          closeModal(false);
        }}
      >
        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={[styles.item, { width: 60, textAlign: "left" }]}>
            کد کالا :
          </Text>
          <Text style={styles.item}>{item.code_product}</Text>
        </View>
        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={[styles.item, { width: 60, textAlign: "left" }]}>
            عنوان کالا :
          </Text>
          <Text style={styles.item}>{item.name_product}</Text>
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
          width: "85%",
          height: "85%",
          backgroundColor: "#FCE9F1",
          borderRadius: 10,
          padding: 10,
        }}
      >
        <View
          style={{
            width: "100%",
            alignItems: "center",
            marginBottom: 10,
            backgroundColor: "#D8C4B6",
            borderRadius: 10,
            flex: 1.2,
          }}
        >
          <Text
            style={{
              fontFamily: "Vazir",
              fontSize: 14,
              color: "#213555",
              fontWeight: "600",
            }}
          >
            لیست کالا
          </Text>
        </View>

        <View
          style={{
            // borderWidth: 1,
            // borderColor: "#4F709C",
            borderRadius: 10,
            marginTop: 10,
            flex: 16,
          }}
        >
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
              placeholder="نام کالا را وارد کنید"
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
            <Text style={{ color: "black" }}>خطا در عملیات گزارش گیری</Text>
          ) : (
            <View>
              <FlatList
                data={state.filterListProduct}
                renderItem={renderItem}
              />
            </View>
          )}
        </View>
        <View
          style={{
            justifyContent: "center",
            alignItems: "center",
            padding: 10,
            flex: 1,
          }}
        >
          <TouchableOpacity
            style={{
              width: 100,
              height: 30,
              borderRadius: 4,
              //   borderColor: "#4F709C",
              //   borderWidth: 1,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#1D267D",
            }}
            onPress={() => {
              // selectProduct("512000");
              closeModal(false);
            }}
          >
            <Text style={{ fontFamily: "Vazir", color: "#F3DEBA" }}>
              انصراف
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export default ProductsListModal;

const styles = StyleSheet.create({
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
  item: {
    color: "black",
    fontFamily: "Vazir",
    fontSize: 12,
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
});
