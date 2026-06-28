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
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useurlContext } from "../../config/context/UrlContext";
const height = Dimensions.get("window").height;
// کامپوننت لودینگ
const LoadingIndicator = () => (
  <View style={styles.loadingContainer}>
    <ActivityIndicator size="large" color={colors.ligth} />
    <Text style={styles.loadingText}>در حال بارگیری...</Text>
  </View>
);
const MoghayeratResSef = ({ navigation }) => {
  const { urlServer } = useurlContext();
  const [dataItem, setData] = useState([]);
  const [loading, setLoading] = useState(false); // استیت لودینگ
  const getMoghayerat = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log("1----------------------------------------");
        setLoading(true); // نمایش لودینگ
        console.log(urlServer + `Report/getMoghayeratResSef?dbname=${db}`);
        const { data } = await axios.get(
          urlServer + `Report/getMoghayeratResSef?dbname=${db}`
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
    console.log("1111----------------------------------------");
    getMoghayerat();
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
        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.itemHeaderTextTitle}> کد کالا: </Text>
          <Text style={styles.itemTextNumber}>{item.code_product}</Text>
        </View>
        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.itemHeaderTextTitle}> عنوان کالا: </Text>
          <Text style={styles.itemText}>{item.name_product}</Text>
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
            <Text style={styles.itemHeaderTextTitle}> شماره رسید: </Text>
            <Text style={[styles.itemTextNumber]}>{item.sh_res}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> شماره سفارش: </Text>
            <Text style={styles.itemTextNumber}>{item.sh_sef}</Text>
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
            <Text style={styles.itemHeaderTextTitle}> تعداد رسید: </Text>
            <Text style={[styles.itemTextNumber]}>{item.q_res}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> تعداد سفارش: </Text>
            <Text style={styles.itemTextNumber}>{item.q_sef}</Text>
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
            <Text style={styles.itemHeaderTextTitle}> مقدار رسید: </Text>
            <Text style={[styles.itemTextNumber]}>{item.meg_res}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> مقدار سفارش: </Text>
            <Text style={styles.itemTextNumber}>{item.meg_sef}</Text>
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
            <Text style={styles.itemHeaderTextTitle}> قیمت رسید: </Text>
            <Text style={[styles.itemTextNumber]}>{item.fi_res}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> قیمت سفارش: </Text>
            <Text style={styles.itemTextNumber}>{item.fi_sef}</Text>
          </View>
        </View>
      </View>
    );
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.txtHeader}> مغایرت سفارش و رسید خرید</Text>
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

export default MoghayeratResSef;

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
