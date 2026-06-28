import {
  Button,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useReducer, useState } from "react";
import DatePicker, { getFormatedDate } from "react-native-modern-datepicker";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import moment from "moment-jalaali";
import colors from "../colors";
import { TextInputMask } from "react-native-masked-text";
import AppPicker from "../../components/AppPicker";

const SearchDate = ({ onSelectDate }) => {
  const curDay = moment().locale("fa").format("jYYYY/jMM/jDD");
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
  initialState = {
    isLeapYear: false,
    claendarClicked: "",
    showModalDate: false,
    selectedOption: "daily",
    month: monthList[0],
    formattedDate1: curDay,
    formattedDate2: curDay,
    formattedCurrentDay: curDay,
    fromDate: curDay,
    toDate: curDay,
  };
  const reducer = (state, action) => {
    switch (action.type) {
      case "ShowModal":
        return {
          ...state,
          showModalDate: action.payload,
        };

      case "setMonth":
        return {
          ...state,
          month: action.payload,
        };
      case "setLeapYear":
        return {
          ...state,
          isLeapYear: action.payload,
        };
      case "setOption":
        return {
          ...state,
          selectedOption: action.payload,
        };
      case "formattedCurrentDay":
        return {
          ...state,
          formattedCurrentDay: action.payload,
        };
      case "setClaendarClicked":
        return {
          ...state,
          claendarClicked: action.payload,
        };
      case "formattedDate1":
        return {
          ...state,
          formattedDate1: action.payload,
        };
      case "formattedDate2":
        return {
          ...state,
          formattedDate2: action.payload,
        };
      case "fromDate":
        return {
          ...state,
          fromDate: action.payload,
        };
      case "toDate":
        return {
          ...state,
          toDate: action.payload,
        };
    }
  };
  const [state, dispatch] = useReducer(reducer, initialState);

  const ModalDate = () => {
    console.log("Modal11");
    return (
      <Modal
        animationType={"fade"}
        transparent={true}
        visible={state.showModalDate}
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
                if (state.claendarClicked == "1") {
                  dispatch({ type: "formattedDate1", payload: date });
                  dispatch({ type: "fromDate", payload: date });
                } else if (state.claendarClicked == "2") {
                  dispatch({ type: "formattedDate2", payload: date });
                  dispatch({ type: "toDate", payload: date });
                } else if (state.claendarClicked == "3") {
                  dispatch({ type: "formattedCurrentDay", payload: date });
                  dispatch({ type: "fromDate", payload: date });
                  dispatch({ type: "toDate", payload: date });
                  onSelectDate(date, date);
                }
                dispatch({ type: "ShowModal", payload: false });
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
              onPress={() => dispatch({ type: "ShowModal", payload: false })}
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
  const CustomOption = () => {
    return (
      <View
        style={{
          flexDirection: "row-reverse",
          justifyContent: "space-between",

          width: "100%",

          alignItems: "center",
          marginTop: 10,
        }}
      >
        <View style={{ flexDirection: "row-reverse", alignItems: "center" }}>
          <Text style={styles.txtDateHeader}>از تاریخ</Text>
          <TextInputMask
            style={styles.txtMask}
            type={"datetime"}
            options={{ format: "YYYY/MM/DD" }}
            value={state.formattedDate1}
            onChangeText={(text) => {
              dispatch({ type: "formattedDate1", payload: text });
              dispatch({ type: "fromDate", payload: text });
            }}
            placeholder="14--/--/--"
            placeholderTextColor="black"
          />
          <FontAwesome
            name="calendar"
            size={wp(6.1111)}
            color={colors.btn2}
            onPress={() => {
              dispatch({ type: "ShowModal", payload: true });
              dispatch({ type: "setClaendarClicked", payload: "1" });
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
            value={state.formattedDate2}
            onChangeText={(text) => {
              dispatch({ type: "formattedDate2", payload: text });
              dispatch({ type: "toDate", payload: text });
            }}
            placeholder="14--/--/--"
            placeholderTextColor="black"
          />
          <FontAwesome
            name="calendar"
            size={wp(6.1111)}
            color={colors.btn2}
            onPress={() => {
              dispatch({ type: "ShowModal", payload: true });
              dispatch({ type: "setClaendarClicked", payload: "2" });
            }}
            style={styles.iconCalendar}
          />
        </View>
      </View>
    );
  };
  const DailyOption = () => {
    return (
      <View
        style={{
          flexDirection: "row-reverse",
          alignItems: "center",
          marginTop: 10,
        }}
      >
        <Text style={styles.txtDateHeader}> تاریخ</Text>
        <TextInputMask
          style={styles.txtMask}
          type={"datetime"}
          options={{ format: "YYYY/MM/DD" }}
          value={state.formattedCurrentDay}
          onChangeText={(text) => {
            dispatch({ type: "formattedCurrentDay", payload: text });
            dispatch({ type: "fromDate", payload: text });
            dispatch({ type: "toDate", payload: text });
          }}
          placeholder="14--/--/--"
          placeholderTextColor="black"
        />
        <FontAwesome
          name="calendar"
          size={wp(6.1111)}
          color={colors.btn2}
          onPress={() => {
            dispatch({ type: "ShowModal", payload: true });
            dispatch({ type: "setClaendarClicked", payload: "3" });
          }}
          style={styles.iconCalendar}
        />
      </View>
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

    const newMonth = {
      label: getMonthLabel(parseInt(currentMonthJalali)),
      value: parseInt(currentMonthJalali),
    };
    dispatch({ type: "setMonth", payload: newMonth });
    // تبدیل عدد ماه به نام فارسی و تنظیم مقادیر state

    const currentYearJalali = moment().jYear();
    const leapYear = moment.jIsLeapYear(currentYearJalali);

    dispatch({ type: "setLeapYear", payload: leapYear });
  }, []);
  const handleOptionSelect = (value) => {
    dispatch({ type: "setOption", payload: value });

    if (value === "daily") {
      dispatch({ type: "fromDate", payload: state.formattedCurrentDay });
      dispatch({ type: "toDate", payload: state.formattedCurrentDay });
    } else if (value === "custom") {
      dispatch({ type: "fromDate", payload: state.formattedDate1 });
      dispatch({ type: "toDate", payload: state.formattedDate2 });
    } else if (value === "monthly") {
      handleChangeMonthName(state.month.value);
    }
  };
  const handleChangeMonthName = (value) => {
    const currentYearJalali = moment().jYear();

    if (value < 7) {
      dispatch({
        type: "fromDate",
        payload:
          currentYearJalali + "/" + String(value).padStart(2, "0") + "/01",
      });
      dispatch({
        type: "toDate",
        payload:
          currentYearJalali + "/" + String(value).padStart(2, "0") + "/31",
      });
    } else if (value >= 7 && value < 12) {
      dispatch({
        type: "fromDate",
        payload:
          currentYearJalali + "/" + String(value).padStart(2, "0") + "/01",
      });
      dispatch({
        type: "toDate",
        payload:
          currentYearJalali + "/" + String(value).padStart(2, "0") + "/30",
      });
    } else if (value == 12) {
      dispatch({
        type: "fromDate",
        payload:
          currentYearJalali + "/" + String(value).padStart(2, "0") + "/01",
      });

      if (isLeapYear)
        dispatch({
          type: "toDate",
          payload:
            currentYearJalali + "/" + String(value).padStart(2, "0") + "/30",
        });
      else
        dispatch({
          type: "toDate",
          payload:
            currentYearJalali + "/" + String(value).padStart(2, "0") + "/29",
        });
    }
  };

  const sendDataToParent = () => {
    onSelectDate(state.fromDate, state.toDate);
  };
  return (
    <>
      <View style={{ padding: 10, alignItems: "center" }}>
        <ModalDate />
        <View style={styles.optionList}>
          {options.map((option) => (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.option,
                state.selectedOption === option.value && styles.selectedOption,
              ]}
              onPress={() => handleOptionSelect(option.value)}
            >
              <Text
                style={[
                  styles.labelOption,
                  state.selectedOption === option.value &&
                    styles.selectedLabelOption,
                ]}
              >
                {option.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {state.selectedOption === "daily" ? (
          <DailyOption />
        ) : state.selectedOption === "custom" ? (
          <CustomOption />
        ) : state.selectedOption === "monthly" ? (
          <AppPicker
            icon="apps"
            items={monthList}
            placeholder="ماه مورد نظر را انتخاب کنید"
            selectedItem={state.month}
            onSelectedItem={(item) => {
              dispatch({ type: "setMonth", payload: item });

              handleChangeMonthName(item.value);
            }}
            countCol={3}
            width="33%"
          />
        ) : null}
      </View>
      <View style={{ width: "100%", alignItems: "center" }}>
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
          onPress={sendDataToParent}
        >
          <Text style={{ fontFamily: "Vazir", fontSize: wp(3.3101) }}>
            نمایش گزارش
          </Text>
        </TouchableOpacity>
      </View>
    </>
  );
};

export default SearchDate;

const styles = StyleSheet.create({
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
});
