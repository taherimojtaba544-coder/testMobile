import {
  ActivityIndicator,
  Alert,
  Button,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useUserContext } from "../../config/context/UserContext";
import { useurlContext } from "../../config/context/UrlContext";
import moment from "moment-jalaali";
import colors from "../../config/colors";
import { TextInputMask } from "react-native-masked-text";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import axios from "axios";
import AppPicker from "../../components/AppPicker";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import DatePicker, { getFormatedDate } from "react-native-modern-datepicker";

const curDay = moment().locale("fa").format("jYYYY/jMM/jDD");
import MapView from "react-native-maps";

const VisitorRoute = ({ navigation }) => {
  Alert.alert("1");
  const { user } = useUserContext();
  const { urlServer } = useurlContext();
  const [fromDate, setFromDate] = useState(curDay);
  const [loadingRefresh, setLoadingRefresh] = useState(false);
  const [showModalDate, setShowModalDate] = useState(false);
  const [visitorListPicker, setVisitorListPicker] = useState([]);
  const [reportData, setReportData] = useState([
    {
      lat: "0",
      lon: "",
      tm: "",
      countOrder: 0,
      countNotOrder: 0,
      countVisit: 0,
      sumTotalPrice: 0,
      avgPriceOrder: 0,
    },
  ]);
  const [cordinates, setCordinates] = useState([
    { latitude: 36.2972, longitude: 59.6067 },
  ]);
  Alert.alert("2");
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="small" color={colors.ligth} />
      <Text style={styles.loadingText}>لطفا کمی صبر کنید...</Text>
    </View>
  );
  Alert.alert("3");
  const CustomOption = () => {
    try {
      return (
        <View style={styles.dateContainer}>
          <View style={{ flexDirection: "row-reverse", alignItems: "center" }}>
            <Text style={styles.txtDateHeader}> تاریخ</Text>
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
              }}
              style={styles.iconCalendar}
            />
          </View>
        </View>
      );
    } catch (error) {
      Alert.alert(error);
      return (
        <View>
          <Text>{error}</Text>
        </View>
      );
    }
  };
  Alert.alert("4");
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
  const getVisitorRoutes = async () => {
    setLoadingRefresh(true);
    console.log("selectedVisitor:", selectedVisitor.value);
    console.log(
      urlServer +
        `Report/getVisitorRoute?dbName=${user.dbName}&codeKarbar=${selectedVisitor.value}&date=${fromDate}&sw=2`
    );
    await axios
      .get(
        urlServer +
          `Report/getVisitorRoute?dbName=${user.dbName}&codeKarbar=${selectedVisitor.value}&date=${fromDate}&sw=2`
      )
      .then((res) => {
        const List1 = [];

        res.data.map((item) => {
          List1.push({
            latitude: parseFloat(item.lat),
            longitude: parseFloat(item.lon),
          });
        });

        setCordinates(List1);
        console.log(cordinates);
        setReportData(res.data);
        setLoadingRefresh(false);
      })
      .catch((error) => {
        setLoadingRefresh(false);
        console.log("errrrror", error);
      });
  };
  Alert.alert("5");
  const [selectedVisitor, setSelectedVisitor] = useState(visitorListPicker[0]);
  const handleChangeVisitorName = (value) => {
    console.log("handleChangeMonthName::::", value);
  };
  useEffect(() => {
    console.log(selectedVisitor);
    getVisitorList();
  }, []);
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
                setFromDate(date);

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
  Alert.alert("6");
  try {
    return (
      <View style={styles.container}>
        <ModalDate />
        <View style={styles.header}>
          <Text style={styles.txtHeader}>مسیر بازاریاب </Text>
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
              getVisitorRoutes();
              console.log("test");
            }}
          >
            <Text style={{ fontFamily: "Vazir", fontSize: wp(3.3101) }}>
              نمایش گزارش
            </Text>
          </TouchableOpacity>
        </View>
        <View style={styles.body}>
          {loadingRefresh ? <LoadingIndicator /> : <></>}
          <MapView
            style={styles.map}
            initialRegion={{
              // latitude: 36.2972,
              // longitude: 59.6067,
              latitude: parseFloat(cordinates[0].latitude),
              longitude: parseFloat(cordinates[0].longitude),
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
          >
            {/* <Polyline
            coordinates={cordinates}
            strokeColor="red" // مشخص کردن رنگ مسیر
            strokeWidth={3} // مشخص کردن ضخامت مسیر
          /> */}
          </MapView>
        </View>
        <View style={styles.footer}>
          <View
            style={{
              flexDirection: "row-reverse",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row-reverse" }}>
              <Text style={styles.itemtxtHeader}>تعداد سفارش : </Text>
              <Text style={styles.itemtxtNUmber}>
                {reportData[0].countOrder}
              </Text>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text style={styles.itemtxtHeader}>تعداد عدم سفارش : </Text>
              <Text style={styles.itemtxtNUmber}>
                {reportData[0].countNotOrder}
              </Text>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text style={styles.itemtxtHeader}>تعداد کل : </Text>
              <Text style={styles.itemtxtNUmber}>
                {reportData[0].countVisit}
              </Text>
            </View>
          </View>
          <View
            style={{
              flexDirection: "row-reverse",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row-reverse" }}>
              <Text style={styles.itemtxtHeader}> مبلغ سفارشات : </Text>
              <Text style={styles.itemtxtNUmber}>
                {reportData[0].sumTotalPrice.toLocaleString()}
              </Text>
            </View>
            <View style={{ flexDirection: "row-reverse" }}>
              <Text style={styles.itemtxtHeader}> میانگین هر سفارش : </Text>
              <Text style={styles.itemtxtNUmber}>
                {reportData[0].avgPriceOrder.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>
      </View>
    );
  } catch (error) {
    Alert.alert(error);
    return (
      <View>
        <Text>{error}</Text>
      </View>
    );
  }
};

export default VisitorRoute;

const styles = StyleSheet.create({
  map: {
    //...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  itemtxtHeader: {
    color: colors.ligth,
    fontSize: 14,
    fontFamily: "Vazir",
    marginLeft: 4,
  },
  itemtxtNUmber: {
    color: colors.btn2,
    fontSize: 14,
    fontFamily: "Yekan",
    marginLeft: 4,
  },
  footer: {
    backgroundColor: "#454545",

    borderRadius: 4,

    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
  },
  body: {
    flex: 1,
    backgroundColor: "#454545",
    marginVertical: hp(1.283),
    borderRadius: 10,
    padding: 10,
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
  modalContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
    height: "100%",
    backgroundColor: "rgba(79,112,156,0.5)",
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
  txtHeader: {
    color: "#ccc",
    fontFamily: "Vazir",
    fontSize: hp(2),
  },
  iconBack: { position: "absolute", top: 5, left: 10 },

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
});
