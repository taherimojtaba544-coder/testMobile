import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useurlContext } from "../../config/context/UrlContext";
import { useUserContext } from "../../config/context/UserContext";
import { Ionicons, AntDesign } from "@expo/vector-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import axios from "axios";
import colors from "../../config/colors";
import AppPicker from "../../components/AppPicker";
import moment from "moment-jalaali";
import { TouchableOpacity } from "react-native";
const monthList = [
  { label: "خرداد", value: 3 },
  { label: "اردیبهشت", value: 2 },
  { label: "فروردین", value: 1 },

  { label: "شهریور", value: 6 },
  { label: "مرداد", value: 5 },
  { label: "تیر", value: 4 },

  { label: "آذر", value: 9 },
  { label: "آبان", value: 8 },
  { label: "مهر", value: 7 },

  { label: "اسفند", value: 12 },
  { label: "بهمن", value: 11 },
  { label: "دی", value: 10 },
];
const HadafFroosh = ({ navigation }) => {
  const { urlServer } = useurlContext();
  const { user } = useUserContext();

  const [month, setMonth] = useState(monthList[0]);
  const [reportData, setReportData] = useState([]);
  const [selectedItemRows, setSelectedItemRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>در حال بارگیری...</Text>
    </View>
  );

  const currentYearJalali = moment().jYear();
  const handleItemClick = (visitorCode1) => {
    console.log(
      "*******************************************************************"
    );
    // بررسی آیا این ردیف انتخاب شده است یا نه
    const isSelected = selectedItemRows.includes(visitorCode1);

    // اگر انتخاب شده بود، حذف از لیست انتخاب شده، در غیر این صورت اضافه کن
    if (isSelected) {
      const updatedSelectedItems = selectedItemRows.filter(
        (vcode) => vcode !== visitorCode1
      );
      setSelectedItemRows(updatedSelectedItems);
    } else {
      setSelectedItemRows([...selectedItemRows, visitorCode1]);
    }
    console.log(selectedItemRows);
    console.log("-----------------------------------------");
  };

  const getReport = async () => {
    setLoading(true);

    await axios

      .get(
        urlServer +
          `Report/getHadafFroosh?dbName=${user.dbName}&karbar=${user.code}&mah=${month.label}&year=${currentYearJalali}`
      )
      .then((res) => {
        // console.log(res.data);
        setReportData(res.data);
        setLoading(false);
      })
      .catch((error) => {
        console.log(error);
        setLoading(false);
      });
  };
  useEffect(() => {
    console.log("currentYearJalali:", currentYearJalali);
    const currentMonthJalali = moment().format("jM");

    const getMonthLabel = (monthNumber) => {
      const monthNames = [
        "فروردین",
        "اردیبهشت",
        "خرداد",
        "تیر",
        "مرداد",
        "شهریور",
        "مهر",
        "آبان",
        "آذر",
        "دی",
        "بهمن",
        "اسفند",
      ];
      return monthNames[monthNumber - 1] || "";
    };

    // تبدیل عدد ماه به نام فارسی و تنظیم مقادیر state
    setMonth({
      label: getMonthLabel(parseInt(currentMonthJalali)),
      value: parseInt(currentMonthJalali),
    });
    console.log(month);
  }, []);
  const handleChangeMonthName = (value) => {
    console.log("handleChangeMonthName::::", value);
  };
  const renderItem = ({ item }) => {
    let ord = item.ord;
    let isSelected = selectedItemRows.includes(item.code_bazaryab);
    let nameIcon = "";
    isSelected ? (nameIcon = "upcircle") : (nameIcon = "downcircle");

    return (
      <View
        style={
          ord == 1
            ? styles.itemFirstRow
            : isSelected && ord == 2
            ? styles.itemMiddleRow
            : ord == 3
            ? styles.itemLastRow
            : null
        }
      >
        {ord == 1 && (
          <View>
            <View
              style={[styles.rowReverse, { justifyContent: "space-between" }]}
            >
              <View style={styles.rowReverse}>
                <Text style={styles.itemHeaderTextTitle}>کد بازاریاب : </Text>
                <Text style={styles.itemTextNumber}>{item.code_bazaryab}</Text>
              </View>
              <AntDesign
                name={nameIcon}
                size={24}
                color="#DFD7BF"
                onPress={() => {
                  handleItemClick(item.code_bazaryab);
                }}
              />
            </View>
            <View style={styles.rowReverse}>
              <Text style={styles.itemHeaderTextTitle}>عنوان بازاریاب : </Text>

              <Text style={styles.itemText}>{item.name_bazaryab}</Text>
            </View>
            <View style={styles.rowReverse}>
              <Text style={styles.itemHeaderTextTitle}>توضیحات :</Text>
              <Text style={styles.itemText}>{item.sharh}</Text>
            </View>
          </View>
        )}
        {ord == 2 && isSelected && (
          <>
            <View style={styles.rowReverse}>
              <Text style={styles.itemHeaderTextTitle}> گروه کالا :</Text>
              <Text style={styles.itemText}>{item.name_cate}</Text>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <View style={[styles.rowReverse, { flex: 1 }]}>
                <Text style={styles.itemHeaderTextTitle}> فروش خالص:</Text>
                <Text style={styles.itemTextNumber}>
                  {item.khales.toLocaleString()}
                </Text>
              </View>

              <View style={[styles.rowReverse, { flex: 1 }]}>
                <Text style={styles.itemHeaderTextTitle}>خالص مقداری</Text>
                <Text style={styles.itemTextNumber}>{item.khales_meg}</Text>
              </View>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <View style={[styles.rowReverse, { flex: 1 }]}>
                <Text style={styles.itemHeaderTextTitle}> کف فروش:</Text>
                <Text style={styles.itemTextNumber}>
                  {item.sales_floor.toLocaleString()}
                </Text>
              </View>
              <View style={[styles.rowReverse, { flex: 1 }]}>
                <Text style={styles.itemHeaderTextTitle}>درصد کف فروش:</Text>
                <Text style={styles.itemTextNumber}>
                  {item.darsad_sales_floor}
                </Text>
              </View>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <View style={[styles.rowReverse, { flex: 1 }]}>
                <Text style={styles.itemHeaderTextTitle}> هدف فروش:</Text>
                <Text style={styles.itemTextNumber}>
                  {item.target.toLocaleString()}
                </Text>
              </View>
              <View style={[styles.rowReverse, { flex: 1 }]}>
                <Text style={styles.itemHeaderTextTitle}>درصد هدف فروش:</Text>
                <Text style={styles.itemTextNumber}>{item.darsad_target}</Text>
              </View>
            </View>
          </>
        )}
        {ord == 3 && (
          <View>
            <View style={styles.rowReverse}>
              <Text style={styles.itemHeaderTextTitle}>جمع کف فروش : </Text>
              <Text style={styles.itemTextNumber}>
                {item.sales_floor.toLocaleString()}
              </Text>
            </View>
            <View style={styles.rowReverse}>
              <Text style={styles.itemHeaderTextTitle}>جمع هدف فروش : </Text>
              <Text style={styles.itemTextNumber}>
                {item.target.toLocaleString()}
              </Text>
            </View>
            <View style={styles.rowReverse}>
              <Text style={styles.itemHeaderTextTitle}>جمع خالص فروش : </Text>
              <Text style={styles.itemTextNumber}>
                {item.khales.toLocaleString()}
              </Text>
            </View>
          </View>
        )}
      </View>
    );
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.txtHeader, { marginBottom: 5 }]}>
          گزارش هدف فروش
        </Text>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 5, left: 10 }}
          onPress={() => navigation.goBack()}
        />
        <AppPicker
          icon="apps"
          items={monthList}
          placeholder="ماه مورد نظر را انتخاب کنید"
          selectedItem={month}
          onSelectedItem={(item) => {
            setMonth(item);
            console.log("&&&&&&&&&&&&&", item.value);
            handleChangeMonthName(item.value);
          }}
          countCol={3}
          width="33%"
        />
        <TouchableOpacity
          style={styles.btnReport}
          onPress={() => {
            getReport();
          }}
        >
          <Text style={{ fontFamily: "Vazir", fontSize: wp(3.3101) }}>
            نمایش گزارش
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.body}>
        {loading && <LoadingIndicator />}
        <FlatList data={reportData} renderItem={renderItem} />
      </View>
    </View>
  );
};

export default HadafFroosh;

const styles = StyleSheet.create({
  body: {
    backgroundColor: "#454545",
    padding: 10,
    marginTop: 5,
    flex: 1,
    width: "100%",
    borderRadius: 4,
  },
  btnReport: {
    width: "50%",
    paddingVertical: hp(0.64),
    paddingHorizontal: wp(1.2731),
    backgroundColor: colors.btn2,
    marginTop: 5,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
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
  itemFirstRow: {
    borderTopRightRadius: 15,
    borderTopLeftRadius: 15,
    padding: 5,
    //borderColor: "#ccc",
    // borderWidth: 0.5,
    backgroundColor: "#5C8374",
  },
  rowReverse: {
    flexDirection: "row-reverse",
  },
  itemLastRow: {
    backgroundColor: "#495E57",
    borderBottomRightRadius: 15,
    borderBottomLeftRadius: 15,
    padding: 5,
    // borderColor: "#ccc",
    // borderWidth: 0.5,
    marginBottom: 5,
  },
  itemMiddleRow: {
    padding: 5,
    borderColor: "#ccc",
    borderWidth: 0.5,
  },
  itemHeaderTextTitle: {
    color: "#fff",
    fontFamily: "Vazir",
    fontSize: wp(3),
  },
  itemTextNumber: {
    color: "#FFE7A0",
    fontFamily: "Yekan",
    fontSize: wp(3),
  },
  itemText: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: wp(3),
  },
});
