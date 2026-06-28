import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import * as Animatable from "react-native-animatable";
import { Ionicons, AntDesign } from "@expo/vector-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import colors from "../../config/colors";
import SearchDate from "../../config/components/SearchDate";
import axios from "axios";
import { useurlContext } from "../../config/context/UrlContext";
import { ActivityIndicator } from "react-native";
import { useUserContext } from "../../config/context/UserContext";
import { Button } from "react-native";

import { useNavigation } from "@react-navigation/native";
import { FadeInDown } from "react-native-reanimated";

const VisitorPerformancce = ({ navigation }) => {
  const { urlServer } = useurlContext();
  const { user } = useUserContext();
  const [showSubReport, setShowSubReport] = useState(false);
  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const handleItemClick = (visitorCode1) => {
    console.log(
      "*******************************************************************"
    );
    // بررسی آیا این ردیف انتخاب شده است یا نه
    const isSelected = selectedItemIds.includes(visitorCode1);

    // اگر انتخاب شده بود، حذف از لیست انتخاب شده، در غیر این صورت اضافه کن
    if (isSelected) {
      const updatedSelectedItems = selectedItemIds.filter(
        (vcode) => vcode !== visitorCode1
      );
      setSelectedItemIds(updatedSelectedItems);
    } else {
      setSelectedItemIds([...selectedItemIds, visitorCode1]);
    }
    console.log(selectedItemIds);
    console.log("-----------------------------------------");
  };

  const [dataItem, setDataItem] = useState([]);

  const [loading, setLoading] = useState(false);
  const getDateFromChild = (fromDate, toDate) => {
    console.log(fromDate, toDate);
    getData(fromDate, toDate);
  };
  const getData = async (fromDate, toDate) => {
    setLoading(true);
    console.log(
      urlServer +
        `Bazaryab/getVisitorPerformance?dbName=${user.dbName}&fromDate=${fromDate}&toDate=${toDate}&karbar=${user.code}`
    );
    await axios
      .get(
        urlServer +
          `Bazaryab/getVisitorPerformance?dbName=${user.dbName}&fromDate=${fromDate}&toDate=${toDate}&karbar=${user.code}`
      )
      .then((res) => {
        setDataItem(res.data);
        setLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setLoading(false);
      });
  };
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );

  const renderItem = ({ item }) => {
    let rowNumber = item.radif;
    let shomareSanad = item.shomare;
    let visitorName = item.visitorName;
    let customerName = item.customerName;
    let visitorCode = item.visitorCode;
    let CountNotOrdering = item.co;
    let reason = item.reason;
    let insertDate = item.insertDate;
    let isSelected = selectedItemIds.includes(visitorCode);
    let priceKol = item.priceKol.toLocaleString();
    let sumPriceGroup = item.sumPriceGroup.toLocaleString();
    let countOrder = item.countOrder;

    let nameIcon = "";
    isSelected ? (nameIcon = "upcircle") : (nameIcon = "downcircle");

    return (
      //<View style={[styles.baseStyle, conditionA ? styles.redBackground : conditionB ? styles.greenBackground : styles.defaultBackground]}>

      <View
        style={
          rowNumber == 1
            ? styles.itemFirstRow
            : shomareSanad == ""
            ? styles.itemLastRow
            : isSelected
            ? styles.itemMiddleRow
            : null
        }
      >
        {rowNumber == 1 && (
          <View style={styles.filedTopContainer}>
            <View style={[styles.filedContainer]}>
              <Text style={styles.itemHeaderTextTitle}>عنوان بازاریاب : </Text>
              <Text style={styles.itemText}>{visitorName}</Text>
            </View>
            {/* <TouchableOpacity style={styles.iconDown}> */}

            <AntDesign
              name={nameIcon}
              size={24}
              color="#DFD7BF"
              onPress={() => {
                handleItemClick(visitorCode);
                console.log(visitorCode);
              }}
            />
            {/* </TouchableOpacity> */}
          </View>
        )}
        {/*  این قسمت برای آیتمایی که به عنوان جزئیات هستن وعدم سفارش نیستن  */}
        {shomareSanad !== "" &&
          rowNumber !== 1 &&
          isSelected &&
          shomareSanad !== "عدم سفارش" && (
            <>
              <View style={styles.filedTopContainer}>
                <View style={styles.filedContainer}>
                  <Text style={styles.itemHeaderTextTitle}> شماره سفارش: </Text>
                  <Text style={styles.itemTextNumber}>{shomareSanad}</Text>
                </View>
                <View style={styles.filedContainer}>
                  <Text style={styles.itemHeaderTextTitle}> تاریخ : </Text>
                  <Text style={styles.itemTextNumber}>{insertDate}</Text>
                </View>
              </View>
              <View style={styles.filedContainer}>
                <Text style={styles.itemHeaderTextTitle}> مشتری : </Text>
                <Text style={styles.itemText}>{customerName}</Text>
              </View>
              <View style={styles.filedContainer}>
                <Text style={styles.itemHeaderTextTitle}> مبلغ: </Text>
                <Text style={styles.itemTextNumber}>{priceKol}</Text>
              </View>
            </>
          )}
        {/*  این قسمت برای آیتمایی که به عنوان جزئیات هستن وعدم سفارش هستن  */}
        {shomareSanad !== "" &&
          rowNumber !== 1 &&
          isSelected &&
          shomareSanad == "عدم سفارش" && (
            <>
              <View style={styles.filedTopContainer}>
                <View style={styles.filedContainer}>
                  <Text style={styles.itemNotOrderingText}>{shomareSanad}</Text>
                </View>
                <View style={styles.filedContainer}>
                  <Text style={styles.itemText}>تاریخ :</Text>
                  <Text style={styles.itemNotOrderingText}>{insertDate}</Text>
                </View>
              </View>
              <View style={styles.filedContainer}>
                <Text style={styles.itemText}>علت :</Text>
                <Text style={styles.itemNotOrderingText}>{reason}</Text>
              </View>
              <View style={styles.filedContainer}>
                <Text style={styles.itemText}>مشتری :</Text>
                <Text style={styles.itemNotOrderingText}>{customerName}</Text>
              </View>
            </>
          )}

        {shomareSanad == "" && (
          <View style={styles.filedTopContainer}>
            <View>
              <View style={styles.filedContainer}>
                <Text style={styles.itemHeaderTextTitle}> تعداد سفارش: </Text>
                <Text style={styles.itemTextNumber}>{countOrder}</Text>
              </View>
              <View style={styles.filedContainer}>
                <Text style={styles.itemHeaderTextTitle}>تعداد عدم سفارش:</Text>
                <Text style={styles.itemText}>{CountNotOrdering}</Text>
              </View>
            </View>

            <View
              style={[
                styles.filedContainer,
                {
                  backgroundColor: "#304D30",
                  alignItems: "center",
                  borderRadius: 25,
                  padding: 5,
                },
              ]}
            >
              <Text style={styles.itemHeaderTextTitle}> جمع مبالغ: </Text>
              <Text style={[styles.itemTextNumber]}>{sumPriceGroup}</Text>
            </View>
          </View>
        )}
      </View>
    );
  };
  useEffect(() => {}, []);
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        {/* <Button title="test" onPress={() => console.log(selectedItemIds)} /> */}
        <Text style={styles.txtHeader}>گزارش عملکرد بازاریاب</Text>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 5, left: 10 }}
          onPress={() => navigation.goBack()}
        />
        <SearchDate onSelectDate={getDateFromChild} />
      </View>
      <View style={styles.body}>
        {loading && <LoadingIndicator />}
        <FlatList data={dataItem} renderItem={renderItem} />
      </View>
    </View>
  );
};

export default VisitorPerformancce;

const styles = StyleSheet.create({
  body: {
    backgroundColor: "#454545",
    padding: 10,
    marginTop: 5,
    flex: 1,
    width: "100%",
    borderRadius: 4,
  },
  container: {
    backgroundColor: colors.primary,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    flex: 1,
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
  txtHeader: {
    color: "#fff",
    fontWeight: "500",
    fontSize: wp(3.85),
    fontFamily: "Vazir",
  },

  filedContainer: {
    flexDirection: "row-reverse",
  },
  filedTopContainer: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
  },
  itemHeaderTextTitle: {
    color: "#fff",
    fontFamily: "Vazir",
    fontSize: wp(3.3101),
  },
  itemText: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: wp(3.3101),
  },
  itemTextNumber: {
    color: "#FFE7A0",
    fontFamily: "Yekan",
    fontSize: wp(3.3101),
  },
  itemNotOrderingText: {
    color: "#87C4FF",
    fontFamily: "Vazir",
    fontSize: wp(3.3101),
  },
  itemFirstRow: {
    borderTopRightRadius: 15,
    borderTopLeftRadius: 15,
    padding: 5,
    borderColor: "#ccc",
    borderWidth: 0.5,
    backgroundColor: "#5C8374",
  },
  itemMiddleRow: {
    padding: 5,
    borderColor: "#ccc",
    borderWidth: 0.5,
  },
  itemLastRow: {
    backgroundColor: "#495E57",
    borderBottomRightRadius: 15,
    borderBottomLeftRadius: 15,
    padding: 5,
    borderColor: "#ccc",
    borderWidth: 0.5,
    marginBottom: 5,
  },
  iconDown: { marginLeft: 10 },
});
