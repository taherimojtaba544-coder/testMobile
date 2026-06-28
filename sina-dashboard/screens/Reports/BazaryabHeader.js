import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import colors from "../../config/colors";
import axios from "axios";
import { TextInputMask } from "react-native-masked-text";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useurlContext } from "../../config/context/UrlContext";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import DatePicker, { getFormatedDate } from "react-native-modern-datepicker";
import moment from "moment-jalaali";
import AppPicker from "../../components/AppPicker";
import { Button } from "react-native";

const BazaryabHeader = ({ navigation }) => {
  const [isLeapYear, setIsLeapYear] = useState(false);

  const { urlServer } = useurlContext();
  const [dataItem, setData] = useState([]);
  const curDay = moment().locale("fa").format("jYYYY/jMM/jDD");
  const [formattedDate1, setFormattedDate1] = useState(curDay);

  const [formattedDate2, setFormattedDate2] = useState(curDay);
  const [formattedCurrentDay, setFormattedCurrentDay] = useState(curDay);

  const [fromDate, setFromDate] = useState(curDay);
  const [toDate, setToDate] = useState(curDay);

  const [claendarClicked, setClaendarClicked] = useState("");

  const [showModalDate, setShowModalDate] = useState(false);

  const [selectedOption, setSelectedOption] = useState("daily");
  const options = [
    { label: "گزارش روزانه", value: "daily" },
    { label: "گزارش ماهانه", value: "monthly" },
    { label: "بازه تاریخ", value: "custom" },
  ];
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
  const [month, setMonth] = useState(monthList[0]);

  const handleChangeMonthName = (value) => {
    console.log("handleChangeMonthName::::", value);
    const currentYearJalali = moment().jYear();

    if (value < 7) {
      setFromDate(
        currentYearJalali + "/" + String(value).padStart(2, "0") + "/01"
      );
      setToDate(
        currentYearJalali + "/" + String(value).padStart(2, "0") + "/31"
      );
    } else if (value >= 7 && value < 12) {
      setFromDate(
        currentYearJalali + "/" + String(value).padStart(2, "0") + "/01"
      );
      setToDate(
        currentYearJalali + "/" + String(value).padStart(2, "0") + "/30"
      );
    } else if (value == 12) {
      setFromDate(
        currentYearJalali + "/" + String(value).padStart(2, "0") + "/01"
      );
      if (isLeapYear)
        setToDate(
          currentYearJalali + "/" + String(value).padStart(2, "0") + "/30"
        );
      else
        setToDate(
          currentYearJalali + "/" + String(value).padStart(2, "0") + "/29"
        );
    }
  };

  const handleOptionSelect = (value) => {
    setSelectedOption(value);

    if (value === "daily") {
      setFromDate(formattedCurrentDay);
      setToDate(formattedCurrentDay);
    } else if (value === "custom") {
      setFromDate(formattedDate1);
      setToDate(formattedDate2);
    } else if (value === "monthly") {
      handleChangeMonthName(month.value);
    }
  };
  const getBazaryabSarjamReport = async () => {
    setData([]);
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        let karbar = object.code;
        console.log(object.code);
        console.log("----------------------------------------");
        console.log(
          urlServer +
            `Bazaryab/getBazaryabSarjam?dbName=${db}&fromDate=${fromDate}&toDate=${toDate}&karbar=${karbar}`
        );
        const { data } = await axios.get(
          urlServer +
            `Bazaryab/getBazaryabSarjam?dbName=${db}&fromDate=${fromDate}&toDate=${toDate}&karbar=${karbar}`
        );

        setData(data);
      }
    } catch (error) {
      console.log("Error", error);
    }
  };
  const ModalDate = () => {
    return (
      <Modal
        animationType={"fade"}
        transparent={true}
        visible={showModalDate}
        style={{ justifyContent: "center", flex: 1 }}
      >
        <View style={styles.modalContainer}>
          <View
            style={{
              backgroundColor: "#090C08",
              borderRadius: 10,
              width: "90%",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <DatePicker
              // onSelectedChange={(date) => {}}
              onDateChange={(date) => {
                if (claendarClicked == "1") {
                  setFormattedDate1(date);
                  setFromDate(date);
                } else if (claendarClicked == "2") {
                  setFormattedDate2(date);
                  setToDate(date);
                } else if (claendarClicked == "3") {
                  setFormattedCurrentDay(date);
                  setFromDate(date);
                  setToDate(date);
                }
                setShowModalDate(false);
              }}
              isGregorian={false}
              selected={getFormatedDate(new Date(), "jYYYY/jMM/jDD")}
              mode="calendar"
              style={{ borderRadius: 10, width: "100%" }}
              options={{
                defaultFont: "Vazir",
                headerFont: "Yekan",
                backgroundColor: "#090C08",
                textHeaderColor: "#FFA25B",
                textDefaultColor: "#F6E7C1",
                selectedTextColor: "#fff",
                mainColor: "#F4722B",
                textSecondaryColor: "#D6C7A1",
                borderColor: "rgba(122, 146, 165, 0.1)",
                textFontSize: wp(3.6),
              }}
            />

            <TouchableOpacity
              onPress={() => setShowModalDate(false)}
              style={{
                backgroundColor: colors.btn2,
                width: wp(33.1018),
                borderRadius: 5,
                justifyContent: "center",
                alignItems: "center",
                padding: 10,
                fontSize: wp(3.8194),
                marginBottom: 10,
              }}
            >
              <Text>بستن</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  };

  useEffect(() => {
    // دریافت ماه جلالی فعلی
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

    const currentYearJalali = moment().jYear();
    const leapYear = moment.jIsLeapYear(currentYearJalali);
    setIsLeapYear(leapYear);
  }, []);

  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          borderWidth: 1,
          borderColor: "#FF8400",
          paddingVertical: hp(1.283),
          paddingHorizontal: wp(2.5463),
          borderRadius: 5,
          marginBottom: 5,
        }}
      >
        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.itemHeaderTextTitle}>عنوان بازاریاب : </Text>
          <Text style={styles.itemText}>{item.title}</Text>
        </View>

        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            marginTop: 5,
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> تعداد فاکتور: </Text>
            <Text style={styles.itemTextNumber}>{item.tedFac}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> تعداد سطر: </Text>
            <Text style={styles.itemTextNumber}>{item.tedSatr}</Text>
          </View>
        </View>
        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
            // backgroundColor: "#27374D",
            width: "100%",
            marginTop: hp(1.283),
          }}
        >
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> فروش: </Text>
            <Text style={styles.itemTextNumber}>
              {item.priceFac.toLocaleString()}
            </Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.itemHeaderTextTitle}> برگشتی: </Text>
            <Text style={[styles.itemTextNumber, { color: "#FEA1A1" }]}>
              {item.barFac.toLocaleString()}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: "row-reverse", marginTop: hp(1.283) }}>
          <Text style={[styles.itemHeaderTextTitle]}> خالص فروش: </Text>
          <Text style={[styles.itemTextNumber, { color: "#F6FA70" }]}>
            {item.mabKhales.toLocaleString()}
          </Text>
        </View>
      </View>
    );
  };

  const CustomOption = () => {
    return (
      <View
        style={{
          flexDirection: "row-reverse",
          justifyContent: "space-between",

          width: "100%",
          marginTop: 5,
        }}
      >
        <View style={{ flexDirection: "row-reverse", alignItems: "center" }}>
          <Text style={styles.txtDateHeader}>از تاریخ</Text>
          <TextInputMask
            style={styles.txtMask}
            type={"datetime"}
            options={{ format: "YYYY/MM/DD" }}
            value={formattedDate1}
            onChangeText={(text) => {
              setFormattedDate1(text);
              setFromDate(text);
            }}
            placeholder="14--/--/--"
            placeholderTextColor="black"
          />
          <FontAwesome
            name="calendar"
            size={wp(6.1111)}
            color={colors.btn2}
            onPress={() => {
              setShowModalDate(true);
              setClaendarClicked("1");
            }}
            style={styles.iconCalendar}
          />
        </View>
        <View style={{ flexDirection: "row-reverse", alignItems: "center" }}>
          <Text style={styles.txtDateHeader}>تا</Text>
          <TextInputMask
            style={styles.txtMask}
            type={"datetime"}
            options={{ format: "YYYY/MM/DD" }}
            value={formattedDate2}
            onChangeText={(text) => {
              setFormattedDate2(text);
              setToDate(text);
            }}
            placeholder="14--/--/--"
            placeholderTextColor="black"
          />
          <FontAwesome
            name="calendar"
            size={wp(6.1111)}
            color={colors.btn2}
            onPress={() => {
              setShowModalDate(true);
              setClaendarClicked("2");
            }}
            style={styles.iconCalendar}
          />
        </View>
      </View>
    );
  };
  const DailyOption = () => {
    return (
      <View style={{ flexDirection: "row-reverse", alignItems: "center" }}>
        <Text style={styles.txtDateHeader}> تاریخ</Text>
        <TextInputMask
          style={styles.txtMask}
          type={"datetime"}
          options={{ format: "YYYY/MM/DD" }}
          value={formattedCurrentDay}
          onChangeText={(text) => {
            setFormattedCurrentDay(text);
            setFromDate(text);
            setToDate(text);
          }}
          placeholder="14--/--/--"
          placeholderTextColor="black"
        />
        <FontAwesome
          name="calendar"
          size={wp(6.1111)}
          color={colors.btn2}
          onPress={() => {
            setShowModalDate(true);
            setClaendarClicked("3");
          }}
          style={styles.iconCalendar}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ModalDate />
      <View style={styles.header}>
        <Text style={styles.txtHeader}> گزارش فروش بازاریاب</Text>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 5, left: 10 }}
          onPress={() => navigation.goBack()}
        />

        <View style={{ padding: 10 }}>
          <View style={styles.optionList}>
            {options.map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.option,
                  selectedOption === option.value && styles.selectedOption,
                ]}
                onPress={() => handleOptionSelect(option.value)}
              >
                <Text
                  style={[
                    styles.labelOption,
                    selectedOption === option.value &&
                      styles.selectedLabelOption,
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
        {selectedOption === "daily" ? (
          <DailyOption />
        ) : selectedOption === "custom" ? (
          <CustomOption />
        ) : selectedOption === "monthly" ? (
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
        ) : (
          <></>
        )}

        <TouchableOpacity
          style={{
            width: "50%",
            paddingVertical: hp(0.64),
            paddingHorizontal: wp(1.2731),
            backgroundColor: colors.btn2,
            marginTop: 5,
            justifyContent: "center",
            alignItems: "center",
            borderRadius: 10,
          }}
          onPress={() => {
            getBazaryabSarjamReport();
          }}
        >
          <Text style={{ fontFamily: "Vazir", fontSize: wp(3.3101) }}>
            نمایش گزارش
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.body}>
        <FlatList data={dataItem} renderItem={renderItem} />
      </View>
      <View style={styles.footer}>
        <View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.txtFooter}>جمع فروش :</Text>
            <Text style={styles.txtFooterNumber}>
              {dataItem
                .reduce((a, v) => (a = a + v.priceFac), 0)
                .toLocaleString()}
            </Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.txtFooter}>جمع برگشتی :</Text>
            <Text style={styles.txtFooterNumber}>
              {dataItem
                .reduce((a, v) => (a = a + v.barFac), 0)
                .toLocaleString()}
            </Text>
          </View>
        </View>
        <View>
          <View
            style={{
              flexDirection: "row-reverse",
              backgroundColor: "#AFC8AD",
              padding: 5,
              borderRadius: 15,
            }}
          >
            <Text style={[styles.txtFooter, { color: "#000" }]}>
              جمع خالص فروش :
            </Text>
            <Text style={[styles.txtFooterNumber, { color: "blue" }]}>
              {dataItem
                .reduce((a, v) => (a = a + v.mabKhales), 0)
                .toLocaleString()}
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
};

export default BazaryabHeader;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    height: "100%",
  },
  header: {
    backgroundColor: "#454545",
    paddingVertical: hp(2.0864),
    paddingHorizontal: wp(3.8194),

    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  txtHeader: {
    color: "#fff",
    fontWeight: "500",
    fontSize: wp(3.8194),
    fontFamily: "Vazir",
  },
  body: {
    width: "100%",
    flex: 1,
    marginTop: hp(1.283),
    backgroundColor: "#454545",
    borderRadius: 5,
  },
  footer: {
    backgroundColor: "#454545",
    borderRadius: 4,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    marginTop: 5,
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
  modalContainer: {
    alignItems: "center",
    justifyContent: "center",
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
  txtDateHeader: {
    color: "#fff",
    fontFamily: "Vazir",
    fontSize: wp(3.3101),
    marginLeft: 5,
  },
  txtMask: {
    backgroundColor: "#fff",
    color: "#000",
    padding: 5,
    borderRadius: 5,
    fontSize: wp(4),
    fontFamily: "Yekan",
    width: wp(25),
  },
  iconCalendar: {
    marginRight: 5,
  },
  option: {
    padding: 10,
    borderRightWidth: 0.5,
    borderColor: colors.blueRadioBtn,
    width: "33.33333%",
    alignItems: "center",
  },
  optionList: {
    flexDirection: "row-reverse",

    backgroundColor: "#45474B",
    borderWidth: 1,
    borderColor: colors.blueRadioBtn,
    borderRadius: 25,
    overflow: "hidden",
  },
  selectedOption: {
    backgroundColor: colors.blueRadioBtn,
  },
  labelOption: {
    color: colors.ligth,
  },
  selectedLabelOption: {},
  txtFooter: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: wp(3.0556),
  },
  txtFooterNumber: {
    color: "#E36414",
    fontFamily: "Yekan",
    fontSize: wp(3.0556),
  },
});
