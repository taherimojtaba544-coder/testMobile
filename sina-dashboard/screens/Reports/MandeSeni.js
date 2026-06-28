import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import colors from "../../config/colors";

import axios from "axios";
import moment from "moment-jalaali";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useurlContext } from "../../config/context/UrlContext";
import { Ionicons } from "@expo/vector-icons";
const height = Dimensions.get("window").height;
const currentDate = moment().locale("fa").format("jYYYY/jMM/jDD");

// کامپوننت لودینگ
const LoadingIndicator = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={colors.ligth} />
    <Text style={styles.loadingText}>در حال بارگیری...</Text>
  </View>
);

const MandeSeni = ({ navigation }) => {
  const { urlServer } = useurlContext();
  const [dataItem, setData] = useState([]);
  const [loading, setLoading] = useState(false); // استیت لودینگ
  const getMandeSeni = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log("1----------------------------------------");
        setLoading(true); // نمایش لودینگ
        console.log(
          urlServer + `Invoice/getMandeSenni?dbName=${db}&date=${currentDate}`
        );
        const { data } = await axios.get(
          urlServer + `Invoice/getMandeSenni?dbName=${db}&date=${currentDate}`
        );

        setData(data);
        console.log("----------------------------------------", data);
        setLoading(false); // مخفی کردن لودینگ
      }
    } catch (error) {
      console.log("Error", error);
    } finally {
      setLoading(false); // مخفی کردن لودینگ
      console.log("--------------------", loading);
    }
  };
  useEffect(() => {
    getMandeSeni();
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
        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            // backgroundColor: "#27374D",
            width: "100%",
            marginTop: 10,
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> شماره سند: </Text>
            <Text style={[styles.itemTextNumber]}>{item.shomare_sanad}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> تاریخ سند: </Text>
            <Text style={styles.itemTextNumber}>{item.date_insert}</Text>
          </View>
        </View>

        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.itemHeaderTextTitle}> کد مشتری: </Text>
          <Text style={styles.itemTextNumber}>{item.code_Tafzili}</Text>
        </View>
        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.itemHeaderTextTitle}> عنوان مشتری: </Text>
          <Text style={styles.itemText}>{item.title}</Text>
        </View>

        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.itemHeaderTextTitle}> آدرس مشتری: </Text>
          <Text style={styles.itemText}>{item.address}</Text>
        </View>

        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.itemHeaderTextTitle}> شرح : </Text>
          <Text style={styles.itemText}>{item.sharh}</Text>
        </View>

        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.itemHeaderTextTitle}>عنوان بازاریاب : </Text>
          <Text style={styles.itemText}>{item.title_bazaryab}</Text>
        </View>

        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            // backgroundColor: "#27374D",
            width: "100%",
            marginTop: 10,
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> مبلغ: </Text>
            <Text style={[styles.itemTextNumber, { color: "#FEA1A1" }]}>
              {item.bed.toLocaleString()}
            </Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> مبلغ تسویه: </Text>
            <Text style={[styles.itemTextNumber, { color: "#00DFA2" }]}>
              {item.s_bes.toLocaleString()}
            </Text>
          </View>
        </View>

        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            // backgroundColor: "#27374D",
            width: "100%",
            marginTop: 10,
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> مانده بدهکاری: </Text>
            <Text style={[styles.itemTextNumber, { color: "#F6FA70" }]}>
              {item.mande_bedehkari.toLocaleString()}
            </Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> مانده سنی: </Text>
            <Text style={[styles.itemTextNumber]}>{item.mande_seni}</Text>
          </View>
        </View>
      </View>
    );
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.txtHeader}> مانده سنی فاکتورها</Text>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 5, left: 10 }}
          onPress={() => navigation.goBack()}
        />
      </View>
      <View style={styles.body}>
        {/* نمایش لودینگ در صورت بارگیری */}
        {loading ? <LoadingIndicator /> : <></>}

        <FlatList data={dataItem} renderItem={renderItem} />
      </View>
    </View>
  );
};

export default MandeSeni;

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
    height: 100,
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
});
