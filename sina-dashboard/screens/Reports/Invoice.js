import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import colors from "../../config/colors";
import axios from "axios";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useurlContext } from "../../config/context/UrlContext";
import { Ionicons, AntDesign } from "@expo/vector-icons";
const Invoice = ({ route, navigation }) => {
  const { urlServer } = useurlContext();
  const { codeTafzil, title, address, tel, mande, vaz } = route.params;
  const screenHeight = Dimensions.get("window").height;
  const [dataItem, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );
  const getInvoice = async () => {
    setLoading(true);
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log(
          urlServer +
            `Invoice/getInvoice?dbname=${db}&CodeTafzili=${codeTafzil}`
        );
        const { data } = await axios.get(
          urlServer +
            `Invoice/getInvoice?dbname=${db}&CodeTafzili=${codeTafzil}`
        );
        setData(data);
        setLoading(false);
      }
    } catch (error) {
      console.warn("Error");
      setLoading(false);
    }
  };
  useEffect(() => {
    getInvoice();
  }, []);

  const renderItem = ({ item }) => {
    // تعریف متغیر color براساس شرط item.mab
    const color = item.mab >= 0 ? "#19A7CE" : "#FF6969";
    return (
      <TouchableOpacity
        onPress={() => {
          console.log(item);
          console.log("-----------------------------------");
          if (item.code_type == "16" && item.noe_sanad == "vo") {
            navigation.navigate("FacotrBody", {
              num: item.shomareSanad,
              date_insert: item.dateSanad,
              code_Tafzili: codeTafzil,
              title: title,
              description: item.sharh,
              address: address,
              tel: tel,
              totalPrice: item.mab,
            });
          }
        }}
        style={{
          width: "100%",
          borderRadius: 10,
          backgroundColor: "#4D4D4D",
          marginVertical: 2,
          padding: 5,
          elevation: 10,
        }}
      >
        <Text style={{ color: "#fff", fontFamily: "Vazir" }}>{item.sharh}</Text>

        <Text style={{ color: "#FFD3B0", fontFamily: "Vazir", fontSize: 14 }}>
          شماره سند :{item.shomareSanad}
        </Text>

        <Text style={{ color: "#FFD3B0", fontFamily: "Vazir", fontSize: 14 }}>
          تاریخ سند :{item.dateSanad}
        </Text>

        <View
          style={{ flexDirection: "row-reverse", justifyContent: "flex-end" }}
        >
          <Text
            style={{
              color: color,
              fontFamily: "Yekan",
              fontSize: 16,
              backgroundColor: "#2C3333",
              padding: 10,
              borderRadius: 20,
            }}
          >
            {item.mab.toLocaleString()}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 5, left: 10 }}
          onPress={() => navigation.goBack()}
        />
        <AntDesign
          name="home"
          size={hp(4)}
          color="#DFD7BF"
          style={{ position: "absolute", top: hp(0.64), right: wp(2.83) }}
          onPress={() => navigation.navigate("Drawer")}
        />

        <Text style={styles.txtHeader}>صورت حساب مشتریان</Text>
        <View
          style={{
            width: "75%",
            height: 1,
            borderBottomColor: "#fff",
            borderBottomWidth: 1,
          }}
        ></View>
        <View style={{ width: "100%", marginTop: 10 }}>
          <View style={styles.item}>
            <Text style={styles.label}>کد مشتری : </Text>
            <Text style={[styles.txtItem, { fontFamily: "Vazir" }]}>
              {codeTafzil}
            </Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.label}>عنوان : </Text>
            <Text style={styles.txtItem}>{title}</Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.label}>نشانی : </Text>
            <Text style={styles.txtItem}>{address}</Text>
          </View>
          <View style={styles.item}>
            <Text style={styles.label}>شماره تماس : </Text>
            <Text style={styles.txtItem}>{tel}</Text>
          </View>

          <View
            style={{
              flexDirection: "row-reverse",
              justifyContent: "flex-end",
            }}
          >
            <View
              style={{
                flexDirection: "row-reverse",

                backgroundColor: vaz === "بد" ? "#91091E" : "#445069",

                borderRadius: 20,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 15,
                paddingVertical: 6,
              }}
            >
              <Text style={[styles.label, { fontSize: 16, fontWeight: "700" }]}>
                مانده :
              </Text>

              <Text
                style={[
                  styles.txtItem,
                  {
                    fontSize: 18,
                    color: "#E7B10A",
                    fontFamily: "Yekan",
                  },
                ]}
              >
                {mande.toLocaleString()}
              </Text>
              <Text style={[styles.txtItem, { fontSize: 15, marginRight: 10 }]}>
                {vaz}
              </Text>
            </View>
          </View>
        </View>
      </View>
      <ScrollView
        style={{
          width: "100%",
          flex: 1,
          // height: screenHeight,
          marginTop: 2,
        }}
      >
        {loading ? (
          <LoadingIndicator />
        ) : (
          <FlatList data={dataItem} renderItem={renderItem} />
        )}
      </ScrollView>
      {/* <View
        style={{
          position: "absolute",
          width: "100%",
          backgroundColor: "#454545",
          height: 70,
          bottom: 0,
          left: 10,
          borderTopLeftRadius: 4,
          borderTopRightRadius: 4,
        }}
      ></View> */}
    </View>
  );
};

export default Invoice;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 10,
  },
  header: {
    backgroundColor: "#454545",
    padding: 10,

    width: "100%",
    fontFamily: "Vazir",
    alignItems: "center",
    borderRadius: 10,
  },
  txtHeader: {
    color: "#fff",
    height: 30,
    fontSize: 15,
  },
  item: {
    flexDirection: "row-reverse",
    fontFamily: "Vazir",
  },
  txtItem: {
    color: "white",
  },
  label: {
    color: "white",

    textAlign: "left",
    fontFamily: "Vazir",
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
