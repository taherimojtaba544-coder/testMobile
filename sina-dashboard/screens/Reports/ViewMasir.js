// MapScreen.js
import React, { useState, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  Button,
  Text,
  TouchableOpacity,
  Modal,
} from "react-native";
import { WebView } from "react-native-webview";
import { readAsStringAsync } from "expo-file-system";
import { Asset } from "expo-asset";
import { useUserContext } from "../../config/context/UserContext";
import { useurlContext } from "../../config/context/UrlContext";
import { FontAwesome, Ionicons } from "@expo/vector-icons";
import moment from "moment-jalaali";
import axios from "axios";
import AppPicker from "../../components/AppPicker";
import { TextInputMask } from "react-native-masked-text";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import DatePicker, { getFormatedDate } from "react-native-modern-datepicker";
import colors from "../../config/colors";
export default function ViewMasir({ navigation }) {
  const [visitorListPicker, setVisitorListPicker] = useState([]);
  const [selectedVisitor, setSelectedVisitor] = useState(visitorListPicker[0]);
  const [showModalDate, setShowModalDate] = useState(false);

  const curDay = moment().locale("fa").format("jYYYY/jMM/jDD");
  const [fromDate, setFromDate] = useState(curDay);
  const [toDate, setToDate] = useState(curDay);
  const [claendarClicked, setClaendarClicked] = useState("");

  const [html, setHtml] = useState(null);
  const [loadingRefresh, setLoadingRefresh] = useState(false);
  const currentDate = moment().locale("fa").format("jYYYY/jMM/jDD");
  const { urlServer } = useurlContext();
  const { user } = useUserContext();
  const [dataListPoint, setDataListPoint] = useState([]);

  const webViewRef = useRef(null);

  useEffect(() => {
    getVisitorList();
    getListPOint(selectedVisitor);

    loadHtml();
  }, []);

  const loadHtml = async () => {
    const asset = Asset.fromModule(require("./../../assets/leafletMap.html"));
    await asset.downloadAsync();
    const fileContent = await readAsStringAsync(asset.localUri);
    setHtml(fileContent);
  };

  const getListPOint = async (bazaryab) => {
    webViewRef.current?.postMessage("CLEAR_MAP");
    console.log("/////////////////", bazaryab);
    setLoadingRefresh(true);
    const code = bazaryab ? bazaryab.value : user.code;
    try {
      const res = await axios.get(
        `${urlServer}Report/getMapPoints?dbName=${user.dbName}&codeKarbar=${code}&curDate=${fromDate}`
      );
      setDataListPoint(res.data);

      // 👇 بفرست به WebView فقط زمانی که داده آماده است
      const convertedPoints = res.data.map((x) => [x.latitude, x.longitude]);
      webViewRef.current?.postMessage(JSON.stringify(convertedPoints));
    } catch (error) {
      console.log("errrrror", error);
    } finally {
      setLoadingRefresh(false);
    }
  };
  const handleChangeVisitorName = (value) => {
    console.log("handleChangeMonthName::::", value);

    console.log("=============>", selectedVisitor);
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

  const sendPointsToWebView = () => {
    const convertedPoints = dataListPoint.map((x) => [x.latitude, x.longitude]);
    webViewRef.current?.postMessage(JSON.stringify(convertedPoints));
  };

  const refreshPoints = async () => {
    await getListPOint(selectedVisitor);
    sendPointsToWebView(); // بعد از آپدیت مجدد نقاط، دوباره ارسال کن به WebView
  };

  if (!html) return null;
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
  return (
    <View style={styles.container}>
      <ModalDate />

      <View style={styles.header}>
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
            getListPOint(selectedVisitor);
            console.log("********>>>>*****", selectedVisitor);
          }}
        >
          <Text style={{ fontFamily: "Vazir", fontSize: wp(3.3101) }}>
            نمایش گزارش
          </Text>
        </TouchableOpacity>
      </View>

      <WebView
        ref={webViewRef}
        originWhitelist={["*"]}
        source={{ html }}
        javaScriptEnabled
        domStorageEnabled={true}
        allowFileAccess={true}
        mixedContentMode="always"
      />
      <Button title="بارگذاری مجدد مسیر" onPress={refreshPoints} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "space-between",
    backgroundColor: colors.primary,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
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
  dateContainer: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    width: "100%",
    padding: 10,
  },
  iconCalendar: {
    marginRight: 5,
  },
  header: {
    alignItems: "center",
    backgroundColor: "#DDDDD8",
    paddingVertical: hp(1.283),
    borderBottomWidth: 0.5,
    borderBottomColor: "gray",
  },
  txtDateHeader: {
    color: "black",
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
