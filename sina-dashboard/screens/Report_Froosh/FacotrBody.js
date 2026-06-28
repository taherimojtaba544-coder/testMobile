import { Dimensions, FlatList, StyleSheet, Text, View } from "react-native";
import React, { useEffect, useState } from "react";

import axios from "axios";
import colors from "../../config/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useurlContext } from "../../config/context/UrlContext";
const windowHeight = Dimensions.get("window").height;
const FacotrBody = ({ route }) => {
  console.log("FacotrBodyFacotrBodyFacotrBodyFacotrBodyFacotrBodyFacotrBody");
  const {
    num,
    date_insert,
    code_Tafzili,
    title,
    description,
    address,
    tel,
    totalPrice,
  } = route.params;
  console.log(route);
  console.log(
    "-----------------------------------------------------------------------"
  );
  const { urlServer } = useurlContext();
  const [dataItem, setData] = useState([]);
  const [dbName, setDbName] = useState("");
  const getFactor = async () => {
    console.log(num);
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;

        console.log(dbName);

        console.log(
          urlServer + `Factor/getFactorBody?dbname=${db}&num=${num}&codeType=16`
        );

        const { data } = await axios.get(
          urlServer + `Factor/getFactorBody?dbname=${db}&num=${num}&codeType=16`
        );
        console.log("///////////////////////////////////");
        setData(data);
        console.log(data);
      }
    } catch (error) {
      console.warn("Error");
      console.log("errooooooooor:" + error);
    }
  };
  useEffect(() => {
    console.log("ussseeeeeeeeeEffecttttttttttttt");
    getFactor();
    console.log("************************");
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
        <Text style={styles.itemHeaderTextTitle}>{item.productName}</Text>
        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}>تعداد : </Text>
            <Text style={styles.itemHeaderTextNumber}>{item.qty}</Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}>جز : </Text>
            <Text style={styles.itemHeaderTextNumber}>{item.joz}</Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}>کل : </Text>
            <Text style={styles.itemHeaderTextNumber}>{item.meghdar}</Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            marginTop: 5,
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}>فی : </Text>
            <Text style={styles.itemHeaderTextNumber}>
              {item.fi.toLocaleString()}
            </Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}>مبلغ : </Text>
            <Text style={styles.itemHeaderTextNumber}>
              {item.price.toLocaleString()}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            marginTop: 5,
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}>تخفیف : </Text>
            <Text style={styles.itemHeaderTextNumber}>
              {item.discount.toLocaleString()}
            </Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}>عوارض مالیات : </Text>
            <Text style={styles.itemHeaderTextNumber}>
              {item.avarez.toLocaleString()}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            marginTop: 5,
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}>ملبغ کل : </Text>
            <Text style={styles.itemHeaderTextNumber}>
              {item.priceTotal.toLocaleString()}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.txtHeader}>فاکتور فروش</Text>
        <View
          style={{
            backgroundColor: "#ccc",
            width: "90%",
            height: 1,
            borderRadius: 10,
            marginBottom: 10,
          }}
        ></View>
        <View style={{ width: "100%" }}>
          <View
            style={{
              flexDirection: "row-reverse",
              justifyContent: "space-between",
              backgroundColor: "#27374D",
              width: "100%",
            }}
          >
            <View style={styles.itemHeaderContainer}>
              <Text style={styles.itemHeaderTextTitle}>شماره :</Text>
              <Text style={styles.itemHeaderTextNumber}>{num}</Text>
            </View>

            <View style={styles.itemHeaderContainer}>
              <Text style={styles.itemHeaderTextTitle}>تاریخ :</Text>
              <Text style={styles.itemHeaderTextNumber}>{date_insert}</Text>
            </View>
          </View>

          <View style={styles.itemHeaderContainer}>
            <Text style={styles.itemHeaderTextTitle}>کد مشتری :</Text>
            <Text style={styles.itemHeaderTextNumber}>{code_Tafzili}</Text>
          </View>
          <View style={styles.itemHeaderContainer}>
            <Text style={styles.itemHeaderTextTitle}>عنوان مشتری :</Text>
            <Text style={styles.itemHeaderText}>{title}</Text>
          </View>
          <View style={styles.itemHeaderContainer}>
            <Text style={styles.itemHeaderTextTitle}>آدرس مشتری :</Text>
            <Text style={styles.itemHeaderText}>{address}</Text>
          </View>
          <View style={styles.itemHeaderContainer}>
            <Text style={styles.itemHeaderTextTitle}> توضیحات :</Text>
            <Text style={styles.itemHeaderText}>{description}</Text>
          </View>
          <View style={styles.itemHeaderContainer}>
            <Text style={styles.itemHeaderTextTitle}> مبلغ فاکتور :</Text>
            <Text
              style={[
                styles.itemHeaderTextNumber,
                { fontSize: 16, color: "#E7B10A" },
              ]}
            >
              {totalPrice.toLocaleString()}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.body}>
        <FlatList
          data={dataItem}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 50 }}
        />
      </View>
    </View>
  );
};

export default FacotrBody;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 10,
  },
  header: {
    backgroundColor: "#454545",
    padding: 15,
    height: 220,
    width: "100%",
    fontFamily: "Vazir",
    alignItems: "center",
    borderRadius: 4,
  },
  txtHeader: {
    color: "#fff",
    height: 30,
    fontSize: 15,
    fontFamily: "Vazir",
  },
  itemHeaderTextTitle: {
    color: "#fff",
    fontFamily: "Vazir",
  },
  itemHeaderContainer: {
    flexDirection: "row-reverse",
  },
  itemHeaderTextNumber: {
    color: "#fff",
    fontFamily: "Yekan",
  },
  itemHeaderText: {
    color: "#fff",
    fontFamily: "Vazir",
  },
  body: {
    backgroundColor: "#454545",
    padding: 15,
    marginTop: 10,
    height: windowHeight - 280,
    width: "100%",

    borderRadius: 4,
  },
});
