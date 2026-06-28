import { StyleSheet, Text, View, TouchableOpacity, Button } from "react-native";
import React, { useEffect, useState } from "react";

import { FontAwesome, Ionicons } from "@expo/vector-icons";
import colors from "../../config/colors";
import moment from "moment-jalaali";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { TextInputMask } from "react-native-masked-text";
import { useurlContext } from "../../config/context/UrlContext";
import { Modal } from "react-native";
import DatePicker, { getFormatedDate } from "react-native-modern-datepicker";
import { useUserContext } from "../../config/context/UserContext";
import axios from "axios";
import { ActivityIndicator } from "react-native";
import { FlatList } from "react-native";
import AppPicker from "../../components/AppPicker";

const OrderServerReport = ({ navigation }) => {
  const { user } = useUserContext();

  const [dataOrder, setDataOrder] = useState([]);

  const [visitorListPicker, setVisitorListPicker] = useState([]);

  const { urlServer } = useurlContext();

  const curDay = moment().locale("fa").format("jYYYY/jMM/jDD");
  const [fromDate, setFromDate] = useState(curDay);
  const [toDate, setToDate] = useState(curDay);
  const [claendarClicked, setClaendarClicked] = useState("");
  const [showModalDate, setShowModalDate] = useState(false);
  const [loadingRefresh, setLoadingRefresh] = useState(false);

  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="small" color={colors.ligth} />
      <Text style={styles.loadingText}>لطفا کمی صبر کنید...</Text>
    </View>
  );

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
                  setFromDate(date);
                } else if (claendarClicked == "2") {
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

  const CustomOption = () => {
    return (
      <View style={styles.dateContainer}>
        <View style={{ flexDirection: "row-reverse", alignItems: "center" }}>
          <Text style={styles.txtDateHeader}>از تاریخ</Text>
          <TextInputMask
            style={styles.txtMask}
            type={"datetime"}
            options={{ format: "YYYY/MM/DD" }}
            value={fromDate}
            onChangeText={(text) => {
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
            value={toDate}
            onChangeText={(text) => {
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
  const getOrdersReport = async () => {
    setLoadingRefresh(true);
    console.log("get orders");
    console.log(
      urlServer +
        `Order/getReportOrder?dbName=${user.dbName}&fromDate=${fromDate}&toDate=${toDate}&karbar=${user.code}`
    );
    await axios
      .get(
        urlServer +
          `Order/getReportOrder?dbName=${user.dbName}&fromDate=${fromDate}&toDate=${toDate}&karbar=${user.code}`
      )
      .then((res) => {
        console.log("1", selectedVisitor);
        const list1 = res.data;
        console.log("2", list1);
        let filterData;
        if (selectedVisitor) {
          filterData = list1.filter(
            (item) => item.visitorCode === selectedVisitor.value
          );
          console.log("3", filterData);
        } else filterData = list1;

        setDataOrder(filterData);
        console.log(dataOrder);
        setLoadingRefresh(false);
      })
      .catch((error) => {
        setLoadingRefresh(false);
        console.log("errrrror", error);
      });
  };
  const getVisitorList = async () => {
    setLoadingRefresh(true);
    console.log("get visitor list");
    console.log(
      urlServer +
        `Order/getListVisitor?dbName=${user.dbName}&karbar=${user.code}`
    );
    await axios
      .get(
        urlServer +
          `Order/getListVisitor?dbName=${user.dbName}&karbar=${user.code}`
      )
      .then((res) => {
        console.log("res.data", res.data);
        const List1 = [];

        res.data.map((item) => {
          List1.push({
            value: item.visitorCode,
            label: item.visitorName,
          });
        });
        setVisitorListPicker(List1);
        console.log(visitorListPicker);
        setLoadingRefresh(false);
      })
      .catch((error) => {
        setLoadingRefresh(false);
        console.log("errrrror", error);
      });
  };

  const [selectedVisitor, setSelectedVisitor] = useState(visitorListPicker[0]);
  const handleChangeVisitorName = (value) => {
    console.log("handleChangeMonthName::::", value);
  };
  useEffect(() => {
    console.log(selectedVisitor);
    getVisitorList();
  }, []);

  const renderItem = ({ item }) => {
    return (
      <View style={styles.itemContainer}>
        <View style={styles.itemView}>
          <View style={styles.itemView}>
            <Text style={styles.itemtxtHeader}>شماره :</Text>
            <Text style={styles.itemNumber}>{item.num_a}</Text>
          </View>
          <View
            style={[styles.itemView, { flex: 1, justifyContent: "flex-end" }]}
          >
            <Text style={styles.itemtxtHeader}>تاریخ :</Text>
            <Text style={styles.itemNumber}>{item.orderDate}</Text>
          </View>
        </View>
        <View style={styles.itemView}>
          <Text style={styles.itemtxtHeader}>مشتری :</Text>
          <Text style={styles.itemNumber}>({item.customerCode})</Text>
          <Text style={styles.itemText} numberOfLines={3}>
            {item.customerTitle}{" "}
          </Text>
        </View>
        <View style={styles.itemView}>
          <Text style={styles.itemtxtHeader}>بازاریاب :</Text>
          <Text style={styles.itemNumber}>({item.visitorCode})</Text>
          <Text style={styles.itemText} numberOfLines={3}>
            {item.visitorTitle}
          </Text>
        </View>
        <View style={[styles.itemView]}>
          <Text style={styles.itemtxtHeader}>شرح :</Text>
          <Text style={styles.itemText}>{item.sharhOrder}</Text>
        </View>

        <View style={styles.resultContainer}>
          <View
            style={{
              flexDirection: "row-reverse",
              justifyContent: "space-between",
            }}
          >
            <View style={styles.resultItem}>
              <Text style={styles.itemResultTxt}> تایید سرپرست</Text>
              {item.taeedSarparast == 1 ? (
                <Ionicons
                  name="checkmark-circle"
                  size={hp(3.0726)}
                  color="#4db6ac"
                />
              ) : item.taeedSarparast == 2 ? (
                <Ionicons
                  name="close-circle"
                  size={hp(3.0726)}
                  color="#FA7070"
                />
              ) : (
                <Ionicons name="remove-circle" size={hp(3.0726)} color="#ccc" />
              )}
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.itemResultTxt}> تایید مدیر فروش</Text>

              {item.taeedModirFroosh == 1 ? (
                <Ionicons
                  name="checkmark-circle"
                  size={hp(3.0726)}
                  color="#4db6ac"
                />
              ) : item.taeedModirFroosh == 2 ? (
                <Ionicons
                  name="close-circle"
                  size={hp(3.0726)}
                  color="#FA7070"
                />
              ) : (
                <Ionicons name="remove-circle" size={hp(3.0726)} color="#ccc" />
              )}
            </View>
            <View style={styles.resultItem}>
              <Text style={styles.itemResultTxt}> شماره فاکتور</Text>
              {item.invoiceNumber ? (
                <Text style={[styles.itemNumber]}>{item.invoiceNumber}</Text>
              ) : (
                <Ionicons name="remove-circle" size={hp(3.0726)} color="#ccc" />
              )}
            </View>

            <View style={styles.resultItem}>
              <Text style={styles.itemResultTxt}> شماره حواله </Text>
              {item.shomareHavale ? (
                <Text style={[styles.itemNumber]}>{item.shomareHavale}</Text>
              ) : (
                <Ionicons name="remove-circle" size={hp(3.0726)} color="#ccc" />
              )}
            </View>
          </View>
          {item.sharh ? (
            <Text
              numberOfLines={2}
              style={{ color: "#FA7070", fontFamily: "Vazir", fontSize: 16 }}
            >
              توضیحات : {item.sharh}
            </Text>
          ) : (
            <></>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ModalDate />

      <View style={styles.header}>
        <Text style={styles.txtHeader}>گزارش سفارشات</Text>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={styles.iconBack}
          onPress={() => navigation.goBack()}
        />
        <CustomOption />

        <AppPicker
          icon="apps"
          items={visitorListPicker}
          placeholder="لیست بازاریاب ها"
          selectedItem={selectedVisitor}
          onSelectedItem={(item) => {
            setSelectedVisitor(item);
            console.log("&&&&&&&&&&&&&", item.value);
            handleChangeVisitorName(item.value);
          }}
          countCol={1}
          width={"100%"}
        />

        <TouchableOpacity
          style={styles.btn}
          onPress={() => {
            getOrdersReport();
          }}
        >
          <Text style={{ fontFamily: "Vazir", fontSize: wp(3.3101) }}>
            نمایش گزارش
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.body}>
        {loadingRefresh ? <LoadingIndicator /> : <></>}
        {/* <Text>{user.dbName}</Text>
        <Text>{user.code}</Text> */}
        <FlatList
          data={dataOrder}
          keyExtractor={(item) => item.num_a}
          renderItem={renderItem}
        />
      </View>
      <View style={styles.footer}></View>
    </View>
  );
};

export default OrderServerReport;

const styles = StyleSheet.create({
  body: {
    flex: 1,
    backgroundColor: "#454545",
    marginVertical: hp(1.283),
    borderRadius: 10,
    padding: 10,
  },
  btn: {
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
    flex: 1,
    justifyContent: "space-between",
    backgroundColor: colors.primary,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
  },
  dateContainer: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    width: "100%",
    padding: 10,
  },
  footer: {
    backgroundColor: "#454545",

    borderRadius: 4,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
  },
  header: {
    alignItems: "center",
    backgroundColor: "#454545",
    paddingVertical: hp(1.283),
    borderRadius: 4,
  },
  iconCalendar: {
    marginRight: 5,
  },
  iconBack: { position: "absolute", top: 5, left: 10 },
  itemContainer: {
    borderWidth: 1,
    borderColor: "#FF8400",
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    padding: 10,
    borderRadius: 5,
    marginBottom: 5,
  },
  itemView: {
    flexDirection: "row-reverse",
  },
  itemNumber: {
    color: colors.placeHolder,
    fontSize: 14,
    fontFamily: "Yekan",
  },
  itemtxtHeader: {
    color: colors.ligth,
    fontSize: 14,
    fontFamily: "Vazir",
    marginLeft: 4,
  },
  itemText: {
    color: colors.placeHolder,
    fontSize: 13,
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
    fontSize: wp(3.074),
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
  resultContainer: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    // borderColor: "#6C5F5B",
    borderColor: "#65B741",
  },
  resultItem: {
    alignItems: "center",
  },
  itemResultTxt: {
    color: "#ccc",
    fontSize: wp(3.0556),
    fontFamily: "Vazir",
    borderBottomWidth: 0.5,
    borderColor: "#6C5F5B",
    paddingBottom: 5,
    marginBottom: 5,
  },

  txtHeader: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: hp(2),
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
});
