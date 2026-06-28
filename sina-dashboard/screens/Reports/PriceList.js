import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import colors from "../../config/colors";
import { Ionicons } from "@expo/vector-icons";
import AppPicker from "../../components/AppPicker";
import axios from "axios";
import { useurlContext } from "../../config/context/UrlContext";
import { useUserContext } from "../../config/context/UserContext";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { printToFileAsync } from "expo-print";
import { shareAsync } from "expo-sharing";
import moment from "moment-jalaali";

const PriceList = ({ navigation }) => {
  const currentDate = moment().locale("fa").format("jYYYY/jMM/jDD");
  const { urlServer } = useurlContext();
  const { user } = useUserContext();
  const { urlProductImage } = useurlContext();
  const [daftarListPicker, setDaftarListPicker] = useState([]);

  const [loadingRefresh, setLoadingRefresh] = useState(false);
  const [dataListGheymat, setDataListGheymat] = useState([]);

  const generatePdf = async () => {
    console.log(dataListGheymat);
    const tableRows = dataListGheymat
      .map(
        (item, index) => `
    <tr>
      <td>${index + 1}</td>
      <td>${item.code_product}</td>
      <td>${item.name_product}</td>
      <td>${item.fiWithTax}</td>
    </tr>
  `
      )
      .join("");
    const html = `
  <html dir="rtl" lang="fa">
    <head>
      <meta charset="UTF-8" />
      <style>
        body {
          font-family: Vazir;
          padding: 24px;
          line-height: 1.6;
        }
        h1 {
          text-align: center;
          margin-bottom: 20px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 20px;
        }
        th, td {
          border: 1px solid #333;
          padding: 8px;
          text-align: center;
        }
        th {
          background-color: #f0f0f0;
        }
        footer {
          margin-top: 40px;
          font-size: 12px;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <h1>لیست قیمت</h1>
      <p>تاریخ: ${currentDate}</p>
      <table>
        <tr>
          <th>ردیف</th>
          <th>کد کالا</th>
          <th>عنوان کالا</th>
          <th> قیمت  </th>
        </tr>
       ${tableRows}
      </table>
      <footer>
      
      </footer>
    </body>
  </html>
`;
    const file = await printToFileAsync({
      html: html,
      base64: false,
    });
    await shareAsync(file.uri);
  };
  const handleChangeDaftar = (value) => {
    console.log("handleChangeDaftar::::", value);
    console.log(
      "******************************************************************"
    );
    console.log(
      "******************************************************************"
    );
    console.log(
      "******************************************************************"
    );
    console.log(
      "******************************************************************"
    );
    getListGheymat();
  };

  const [selectedDaftar, setSelectedDaftar] = useState({
    label: "",
    value: 1,
  });

  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="small" color={colors.ligth} />
      <Text style={styles.loadingText}>لطفا کمی صبر کنید...</Text>
    </View>
  );

  const getDaftarList = async () => {
    console.log("list gheymat start");
    setLoadingRefresh(true);
    console.log(urlServer + `Setting/getDafater?dbName=${user.dbName}`);
    await axios
      .get(urlServer + `Setting/getDafater?dbName=${user.dbName}`)
      .then((res) => {
        console.log("res.data", res.data);
        const List1 = [];

        res.data.map((item) => {
          List1.push({
            value: item.id,
            label: item.title,
          });
        });
        setDaftarListPicker(List1);
        console.log("----->", daftarListPicker);
        setSelectedDaftar(List1[0]);

        setLoadingRefresh(false);
        getListGheymat();
      })
      .catch((error) => {
        setLoadingRefresh(false);
        console.log("errrrror", error);
      });
  };
  useEffect(() => {
    getDaftarList();
  }, []);
  const getListGheymat = async () => {
    console.log("urlProductImage ==>>>> ", urlProductImage);
    console.log(
      "selectedDaftar----------------------------------",
      selectedDaftar
    );
    setLoadingRefresh(true);
    console.log("get ListGheymat");
    console.log(
      urlServer +
        `Product/getListGheymat?dbName=${user.dbName}&Id=${selectedDaftar.value}`
    );
    await axios
      .get(
        urlServer +
          `Product/getListGheymat?dbName=${user.dbName}&Id=${selectedDaftar.value}`
      )
      .then((res) => {
        console.log("sssssssssssss1", selectedDaftar);
        const list1 = res.data;
        console.log("sssssssssssss2", list1);
        setDataListGheymat(list1);
        setLoadingRefresh(false);
      })
      .catch((error) => {
        setLoadingRefresh(false);
        console.log("errrrror", error);
      });
  };
  const renderItem = ({ item }) => {
    const imageUrl = item.img;
    return (
      <View
        style={{
          flex: 1,
          flexDirection: "row-reverse",
          padding: 5,
          marginBottom: 5,
          borderRadius: 5,

          borderColor: "#f6bd60",
          borderWidth: 0.5,
        }}
      >
        <View
          style={{
            flex: 1,

            justifyContent: "space-between",
          }}
        >
          <View style={{ flexDirection: "row-reverse", padding: 5 }}>
            <Text style={styles.item}>کد کالا :</Text>
            <Text style={styles.itemNumber}>{item.code_product}</Text>
          </View>
          <View style={{ flexDirection: "row-reverse", flexWrap: "wrap" }}>
            <Text style={styles.item}>{item.name_product}</Text>
          </View>
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.item}> قیمت پایه :</Text>
            <Text style={styles.itemNumber}>
              {item.fi_kala.toLocaleString()}
            </Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={styles.item}> قیمت با مالیات:</Text>
            <Text style={styles.itemNumber}>
              {item.fiWithTax.toLocaleString()}
            </Text>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <Image
            source={{
              uri: urlProductImage + imageUrl,
            }}
            style={styles.imageProduct}
            resizeMode="center"
          />
        </View>
      </View>
    );
  };
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View
          style={{
            width: "100%",
            alignItems: "center",
            marginBottom: 5,
          }}
        >
          <Text style={[styles.txtHeader]}>لیست قیمت</Text>
          <Text style={{ color: "#aaa", marginTop: 10, fontFamily: "Yekan" }}>
            تاریخ امروز : {currentDate}
          </Text>
        </View>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={32}
          color="#DFD7BF"
          style={{ position: "absolute", top: 5, left: 10 }}
          onPress={() => navigation.goBack()}
        />

        <View
          style={{
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 10,
          }}
        >
          <AppPicker
            icon="apps"
            items={daftarListPicker}
            placeholder="دسته بندی قیمت"
            selectedItem={selectedDaftar}
            onSelectedItem={(item) => {
              setSelectedDaftar(item);
              console.log("&&&&&&&&&&&&&", item.value);
              handleChangeDaftar(item.value);
            }}
            countCol={1}
            width={"100%"}
          />
          <TouchableOpacity
            style={styles.btn}
            onPress={() => {
              getListGheymat();
            }}
          >
            <Text style={{ fontFamily: "Vazir", fontSize: wp(3.3101) }}>
              نمایش گزارش
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.body}>
        {loadingRefresh ? <LoadingIndicator /> : <></>}
        {/* <Text>{user.dbName}</Text>
        <Text>{user.code}</Text> */}
        <FlatList
          data={dataListGheymat}
          keyExtractor={(item) => item.code_product}
          renderItem={renderItem}
        />
      </View>
      <View style={styles.footer}>
        <TouchableOpacity style={styles.btnPdf} onPress={generatePdf}>
          <Text style={{ fontFamily: "Vazir", fontSize: wp(3.3101) }}>
            خروجی PDF
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default PriceList;

const styles = StyleSheet.create({
  footer: {
    backgroundColor: "#454545",
    height: 60,
    borderRadius: 10,
    padding: 2,
    justifyContent: "center",
    alignItems: "center",
  },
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
  btnPdf: {
    width: "50%",
    padding: 2,
    height: 40,
    backgroundColor: "#F7AD45",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 10,
    flexDirection: "row",
  },
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 10,
    height: "100%",
  },
  imageProduct: {
    width: wp(32.5925),
    height: hp(17.8047),
    borderRadius: 10,
    backgroundColor: "#d8e2dc",
  },
  itemNumber: {
    color: "#fff",
    fontFamily: "Yekan",
    fontSize: wp(4),
  },
  item: {
    color: "#fff",
    fontFamily: "Vazir",
    fontSize: wp(3.5),
  },
  header: {
    backgroundColor: "#454545",
    paddingHorizontal: 15,
    paddingTop: 15,
    borderRadius: 10,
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
    fontSize: 15,
    fontFamily: "Vazir",
  },
});
