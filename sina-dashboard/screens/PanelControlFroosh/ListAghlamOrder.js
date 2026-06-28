import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";

import axios from "axios";
import colors from "../../config/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useurlContext } from "../../config/context/UrlContext";
import {
  AntDesign,
  Octicons,
  MaterialIcons,
  Ionicons,
  Feather,
} from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
const windowHeight = Dimensions.get("window").height;
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
const ListAghlamOrder = ({ route }) => {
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
  const { urlServer } = useurlContext();
  const [dataItem, setData] = useState([]);
  const [dbName, setDbName] = useState("");
  const [loadingState, setLoadingState] = useState({
    isLoading: false,
    err: "",
  });

  const navigation = useNavigation();
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>لطفا صبر کنید ...</Text>
    </View>
  );
  const getFactor = async () => {
    setLoadingState({ isLoading: true, err: "" });
    console.log(loadingState);
    console.log(num);
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;

        console.log(dbName);

        console.log(
          "============================================>",
          urlServer +
            `Factor/GetBarFrooshBody?dbname=${db}&num=${num}&codeType=18`
        );

        await axios
          .get(
            urlServer +
              `Factor/GetBarFrooshBody?dbname=${db}&num=${num}&codeType=18`
          )
          .then((res) => {
            setLoadingState({ isLoading: false, err: "" });
            console.log(loadingState);
            setData(res.data);
          })

          .catch((error) => {
            console.log(error);
            setLoadingState({ isLoading: false, err: "خطا در نمایش گزارش" });
          });
      }
    } catch (error) {
      console.warn("Error");
      console.log("errooooooooor:" + error);
      setLoadingState({ isLoading: false, err: "خطا در نمایش گزارش" });
    }
  };
  useEffect(() => {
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
            <Text style={styles.itemHeaderTextTitle}>قیمت پیشنهادی : </Text>
            <Text style={styles.itemHeaderTextNumber}>
              {item.offerPrice.toLocaleString()}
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
            <Text style={styles.itemHeaderTextTitle}> مبلغ: </Text>
            <Text style={styles.itemHeaderTextNumber}>
              {item.price.toLocaleString()}
            </Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}>تخفیف : </Text>
            <Text style={styles.itemHeaderTextNumber}>
              {item.discount.toLocaleString()}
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
            <Text style={styles.itemHeaderTextTitle}>عوارض مالیات : </Text>
            <Text style={styles.itemHeaderTextNumber}>
              {item.avarez.toLocaleString()}
            </Text>
          </View>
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
        <Text style={styles.txtHeader}> درخواست فروش </Text>
        <View
          style={{
            position: "absolute",
            left: 15,
            top: 10,
          }}
        >
          <Ionicons
            name="arrow-back-circle-sharp"
            size={32}
            color="#DFD7BF"
            onPress={() => {
              navigation.goBack();
            }}
          />
        </View>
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
            <Text style={styles.itemHeaderTextTitle}> مبلغ نهایی :</Text>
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
        {loadingState.isLoading ? (
          <LoadingIndicator />
        ) : loadingState.err ? (
          <Text style={{ color: "#FFF" }}>خطا در نمایش گزارش گیری</Text>
        ) : (
          <FlatList
            data={dataItem}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 50 }}
          />
        )}
      </View>
    </View>
  );
};

export default ListAghlamOrder;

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
    height: 35,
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
