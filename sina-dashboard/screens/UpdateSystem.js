import { Alert, StyleSheet, Text, View } from "react-native";
import React, { useState } from "react";
import colors from "../config/colors";
import { Dimensions } from "react-native";
import { TouchableOpacity } from "react-native";
import { MaterialIcons, Ionicons } from "@expo/vector-icons";
import {
  createTableProduct,
  dropProducts,
  getAllProducts,
  insertProduct,
} from "../config/database/ProductsDatabase";
import { ActivityIndicator } from "react-native";
import moment from "moment-jalaali";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createTableCustomer,
  dropCustomer,
  getCustomers,
  insertCustomer,
} from "../config/localDatabase";
import LottieView from "lottie-react-native";
import {
  createTableCastomerGroup,
  dropCustomerGroup,
  insertCustomerGroup,
} from "../config/database/CustomerGroupTable";
import { Button } from "react-native";
import { useurlContext } from "../config/context/UrlContext";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import {
  createTableCustomerTour,
  dropCustomerTour,
  insertCustomerTour,
} from "../config/database/CustomersRout";
import {
  createTableCategory,
  dropCategory,
  insertCategory,
} from "../config/database/CategoryTable";
import {
  createTableLastStateOfOrder,
  dropLastStateOfOrder,
} from "../config/database/LastStateOfOrder";
import {
  alterOrderColumns,
  createTableOrder,
  dropOrder,
} from "../config/database/OrderTable";
import {
  createTableNahveTasvie,
  dropNahveTasvie,
  insertNahveTasvie,
} from "../config/database/NahveTasvieTable";
import {
  createTableLocation,
  dropTableLocation,
} from "../config/database/locationTable";
import {
  createTableStore,
  dropStores,
  insertStores,
} from "../config/database/Stores_List";

const height = Dimensions.get("window").height;
const width = Dimensions.get("window").width;
const UpdateSystem = ({ navigation }) => {
  const { urlServer } = useurlContext();
  const [isLoadingProduct, setISLoadingProduct] = useState(false);
  const [isLoadingCategory, setISLoadingCategory] = useState(false);
  const [isLoadingNahveTasvie, setISLoadingNahveTasvie] = useState(false);
  const [isLoadingCustomer, setISLoadingCustomer] = useState(false);
  const [isLoadingCustomerTour, setISLoadingCustomerTour] = useState(false);
  const [isLoadingTabaghe, setIsLoadingTabaghe] = useState(false);

  const [isLoadingStores, setIsLoadingStores] = useState(false);
  const [labelStoer, setlabelStore] = useState({ title: "", type: "" });

  const [labelProduct, setLabelProduc] = useState({ title: "", type: "" });
  const [labelCategory, setLabelCategory] = useState({ title: "", type: "" });
  const [labelNahveTasvie, setLabelNahveTasvie] = useState({
    title: "",
    type: "",
  });
  const [labelCustomer, setLabelCustomer] = useState({ title: "", type: "" });
  const [labelCustomerTour, setLabelCustomerTour] = useState({
    title: "",
    type: "",
  });
  const [labelTabaghe, setLabelTabaghe] = useState({ title: "", type: "" });

  const InsertStoresFromServer = async () => {
    dropStores();
    createTableStore();

    try {
      setIsLoadingStores(true);

      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log(urlServer + `Product/getStores?dbName=${db}`);
        await axios
          .get(urlServer + `Product/getStores?dbName=${db}`)
          .then((response) => {
            response.data.map((item) => {
              insertStores(item.code_store, item.name_store);
            });

            setIsLoadingStores(false);
            setlabelStore({ title: "دریافت لیست انبار انجام شد", type: "ok" });
          })
          .catch((error) => {
            setIsLoadingStores(false);
            setlabelStore({
              title: "خطا در دریافت اطلاعات لیست انبار",
              type: "error",
            });
            console.log("***********************", error);
          })
          .finally(() => {});
      }
    } catch (error) {
      setIsLoadingStores(false);
      setlabelStore({
        title: "خطا در دریافت اطلاعات اطلاعات لیست انبار",
        type: "error",
      });
      console.log("-------------------------", error);
    }
  };

  const InsertProductsFromServer = async () => {
    dropProducts();
    createTableProduct();

    try {
      setISLoadingProduct(true);

      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log(
          urlServer + `Product/getProductListWithFi?dbName=${db}&codeGroup=0`
        );
        await axios
          .get(
            urlServer + `Product/getProductListWithFi?dbName=${db}&codeGroup=0`
          )
          .then((response) => {
            response.data.map((item) => {
              insertProduct(
                item.id,
                item.productCode,
                item.productName,
                item.ratio,
                item.taxOnValueAdded,
                item.remaining,
                item.codeTabaghe,
                item.basePrice,
                item.minPrice,
                item.maxPrice,
                item.unitName,
                item.unitValue,
                item.enableProduct,
                item.imageUrl,
                item.code_category
              );
            });

            setISLoadingProduct(false);
            setLabelProduc({ title: "دریافت لیست کالا انجام شد", type: "ok" });
          })
          .catch((error) => {
            setISLoadingProduct(false);
            setLabelProduc({
              title: "خطا در دریافت اطلاعات لیست کالا",
              type: "error",
            });
            console.log("***********************", error);
          })
          .finally(() => {});
      }
    } catch (error) {
      setISLoadingProduct(false);
      setLabelProduc({
        title: "خطا در دریافت اطلاعات اطلاعات لیست کالا",
        type: "error",
      });
      console.log("-------------------------", error);
    }
  };
  const InsertCategoryFromServer = async () => {
    dropCategory();
    createTableCategory();

    try {
      setISLoadingCategory(true);

      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log(urlServer + `Category/getAll?dbName=${db}`);
        await axios
          .get(urlServer + `Category/getAll?dbName=${db}`)
          .then((response) => {
            response.data.map((item) => {
              insertCategory(item.code_category, item.name_category);
            });

            setISLoadingCategory(false);
            setLabelCategory({
              title: "دریافت لیست  گروه کالا انجام شد",
              type: "ok",
            });
          })
          .catch((error) => {
            setISLoadingCategory(false);
            setLabelCategory({
              title: "خطا در دریافت اطلاعات گروه کالا",
              type: "error",
            });
            console.log("***********************", error);
          })
          .finally(() => {});
      }
    } catch (error) {
      setISLoadingCategory(false);
      setLabelCategory({
        title: "خطا در دریافت اطلاعات گروه کالا",
        type: "error",
      });
      console.log("-------------------------", error);
    }
  };

  const InsertNahveTasvieFromServer = async () => {
    dropNahveTasvie();
    createTableNahveTasvie();

    try {
      setISLoadingNahveTasvie(true);

      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        console.log(urlServer + `Order/getNahveTasvie?dbName=${db}`);
        await axios
          .get(urlServer + `Order/getNahveTasvie?dbName=${db}`)
          .then((response) => {
            response.data.map((item) => {
              insertNahveTasvie(item.codeNahveT, item.nameNahveT);
            });

            setISLoadingNahveTasvie(false);
            setLabelNahveTasvie({
              title: "دریافت لیست نحوه تسویه انجام شد",
              type: "ok",
            });
          })
          .catch((error) => {
            setISLoadingNahveTasvie(false);
            setLabelNahveTasvie({
              title: "خطا در دریافت اطلاعات نحوه تسویه",
              type: "error",
            });
            console.log("***********************", error);
          })
          .finally(() => {});
      }
    } catch (error) {
      setISLoadingNahveTasvie(false);
      setLabelNahveTasvie({
        title: "خطا در دریافت اطلاعات نحوه تسویه",
        type: "error",
      });
      console.log("-------------------------", error);
    }
  };

  const InsertCustomersFromServer = async () => {
    console.log("------------------------------------------------");
    dropCustomer();
    createTableCustomer();

    try {
      setISLoadingCustomer(true);
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        let userCode = object.code;
        console.log(
          urlServer + `Invoice/getCustomers?dbName=${db}&userCode=${userCode}`
        );
        await axios
          .get(
            urlServer + `Invoice/getCustomers?dbName=${db}&userCode=${userCode}`
          )
          .then((response) => {
            response.data.map((item) => {
              insertCustomer(
                item.codeTafzil,
                item.title,
                item.address,
                item.tel,
                item.codeTabaghe,
                item.nameTabaghe
              );
            });
            setISLoadingCustomer(false);
            setLabelCustomer({
              title: "دریافت لیست مشتریان انجام شد",
              type: "ok",
            });
          })
          .catch((error) => {
            setISLoadingCustomer(false);
            setLabelCustomer({
              title: "خطا در دریافت لیست مشتریان",
              type: "error",
            });
          })
          .finally(() => {});
      }
    } catch (error) {
      setISLoadingCustomer(false);
      setLabelCustomer({ title: "خطا در دریافت لیست مشتریان", type: "error" });
    }
  };

  const InsertTabagheFromServer = async () => {
    dropCustomerGroup();
    createTableCastomerGroup();

    try {
      setIsLoadingTabaghe(true);
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        let userCode = object.code;
        console.log(urlServer + `Invoice/getCustomersGroup?dbName=${db}`);
        await axios
          .get(urlServer + `Invoice/getCustomersGroup?dbName=${db}`)
          .then((response) => {
            response.data.map((item) => {
              insertCustomerGroup(item.codeTabaghe, item.nameTabaghe);
            });
            setIsLoadingTabaghe(false);
            setLabelTabaghe({
              title: "دریافت لیست گروه مشتریان انجام شد",
              type: "ok",
            });
          })
          .catch((error) => {
            setIsLoadingTabaghe(false);
            setLabelTabaghe({
              title: "خطا در دریافت لیست گروه مشتریان",
              type: "error",
            });
          })
          .finally(() => {});
      }
    } catch (error) {
      setISLoadingCustomer(false);
      setLabelCustomer({
        title: "خطا در دریافت لیست گروه مشتریان",
        type: "error",
      });
    }
  };
  const InsertCustomersTourFromServer = async () => {
    dropCustomerTour();
    createTableCustomerTour();

    try {
      setISLoadingCustomerTour(true);
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;
        let userCode = object.code;
        const curDay = moment().locale("fa").format("jYYYY/jMM/jDD");
        console.log(
          urlServer +
            `Invoice/getCustomersTour?dbName=${db}&userCode=${userCode}&date=${curDay}`
        );
        await axios
          .get(
            urlServer +
              `Invoice/getCustomersTour?dbName=${db}&userCode=${userCode}&date=${curDay}`
          )
          .then((response) => {
            // console.log(response.data);
            response.data.map((item) => {
              insertCustomerTour(
                item.codeTafzil,
                item.title,
                item.address,
                item.tel,
                item.codeTabaghe,
                item.nameTabaghe
              );
            });
            setISLoadingCustomerTour(false);
            setLabelCustomerTour({
              title: "دریافت لیست مشتریان مسیر انجام شد",
              type: "ok",
            });
          })
          .catch((error) => {
            setISLoadingCustomerTour(false);
            setLabelCustomerTour({
              title: "خطا در دریافت لیست مشتریان مسیر",
              type: "error",
            });
          })
          .finally(() => {});
      }
    } catch (error) {
      setISLoadingCustomerTour(false);
      setLabelCustomerTour({
        title: "خطا در دریافت لیست مشتریان مسیر",
        type: "error",
      });
    }
  };
  // کامپوننت لودینگ
  const LoadingIndicator = () => (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color={colors.ligth} />
      <Text style={styles.loadingText}>لطفا کمی صبر کنید ... </Text>
    </View>
  );

  const handleRestApp = () => {
    Alert.alert(
      "آیا مطمئنید؟",
      "آیا می‌خواهید ادامه دهید؟",
      [
        {
          text: "لغو",
          style: "cancel",
        },
        {
          text: "تایید",
          onPress: () => {
            dropLastStateOfOrder();
            dropOrder();
            createTableLastStateOfOrder();
            createTableOrder();
            alterOrderColumns();
            dropTableLocation();
            createTableLocation();

            Alert.alert("تنظیم مجدد انجام شد");
            console.log("عملیات انجام شد!");
          },
        },
      ],
      { cancelable: false }
    );
  };

  return (
    <View style={styles.container}>
      <Ionicons
        name="arrow-back-circle-sharp"
        size={32}
        color="#DFD7BF"
        style={{ position: "absolute", top: 15, left: 15 }}
        onPress={() => navigation.goBack()}
      />
      {labelCustomer.title &&
        labelStoer.title &&
        labelProduct.title &&
        labelCategory.title &&
        labelCategory.title &&
        labelTabaghe &&
        labelCustomerTour.title && (
          <View style={{ justifyContent: "flex-end", alignItems: "flex-end" }}>
            <LottieView
              source={require("../assets/Jsons/completed1.json")}
              autoPlay
              loop={false} // اجرای انیمیشن بدون حالت لوپ
              style={{ width: wp(65.1851), height: hp(35.6095) }}
              speed={2}
            />
            <Text style={styles.textInfo}>بروزرسانی انجام شد</Text>
          </View>
        )}
      {/* <Button
        title="list customer"
        onPress={() => {
          getCustomers((items) => {
            console.log(items);
          });
        }}
      /> */}
      <TouchableOpacity
        style={styles.btn}
        onPress={() => {
          setISLoadingProduct(true);
          setIsLoadingStores(true);
          setISLoadingCategory(true);
          setISLoadingNahveTasvie(true);
          setISLoadingCustomer(true);
          setISLoadingCustomerTour(true);
          setIsLoadingTabaghe(true);
          setLabelProduc({ title: "", type: "" });
          setlabelStore({ title: "", type: "" });
          setLabelNahveTasvie({ title: "", type: "" });
          setLabelCustomer({ title: "", type: "" });
          setLabelCustomerTour({ title: "", type: "" });
          setLabelTabaghe({ title: "", type: "" });
          InsertTabagheFromServer();
          InsertCategoryFromServer();
          InsertNahveTasvieFromServer();
          InsertCustomersFromServer();
          InsertCustomersTourFromServer();
          InsertProductsFromServer();
          InsertStoresFromServer();
        }}
      >
        <MaterialIcons
          name="update"
          size={24}
          color="black"
          style={styles.icon}
        />
        <Text style={styles.textBtn}>بروزرسانی اطلاعات برنامه</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.btnReste} onPress={handleRestApp}>
        <Text>Reset Application</Text>
      </TouchableOpacity>
      {/* <Button
        title="update product"
        onPress={() => InsertProductsFromServer()}
      /> */}
      {/* <Button title="Get product" onPress={() => getAllProducts()} /> */}

      {(labelProduct.title ||
        labelStoer.title ||
        labelCategory.title ||
        labelNahveTasvie.title ||
        labelCustomer.title ||
        labelTabaghe.title ||
        labelCustomerTour.title) && (
        <View style={styles.viewInfo}>
          <View style={{ flexDirection: "row-reverse" }}>
            {labelTabaghe.title && (
              <LottieView
                source={
                  labelTabaghe.type === "ok"
                    ? require("../assets/Jsons/check1.json")
                    : require("../assets/Jsons/unCheck.json")
                }
                autoPlay
                loop={false} // اجرای انیمیشن بدون حالت لوپ
                style={{ width: wp(9.1666), height: hp(4.6089) }}
                speed={4}
              />
            )}

            <Text style={styles.textInfo}>{labelTabaghe.title}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            {labelCustomer.title && (
              <LottieView
                source={
                  labelCustomer.type === "ok"
                    ? require("../assets/Jsons/check1.json")
                    : require("../assets/Jsons/unCheck.json")
                }
                autoPlay
                loop={false} // اجرای انیمیشن بدون حالت لوپ
                style={{ width: wp(9.1666), height: hp(4.6089) }}
                speed={4}
              />
            )}
            <Text style={styles.textInfo}>{labelCustomer.title}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            {labelCustomerTour.title && (
              <LottieView
                source={
                  labelCustomerTour.type === "ok"
                    ? require("../assets/Jsons/check1.json")
                    : require("../assets/Jsons/unCheck.json")
                }
                autoPlay
                loop={false} // اجرای انیمیشن بدون حالت لوپ
                style={{ width: wp(9.1666), height: hp(4.6089) }}
                speed={4}
              />
            )}
            <Text style={styles.textInfo}>{labelCustomerTour.title}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            {labelProduct.title && (
              <LottieView
                source={
                  labelProduct.type === "ok"
                    ? require("../assets/Jsons/check1.json")
                    : require("../assets/Jsons/unCheck.json")
                }
                autoPlay
                loop={false} // اجرای انیمیشن بدون حالت لوپ
                style={{ width: wp(9.1666), height: hp(4.6089) }}
                speed={4}
              />
            )}

            <Text style={styles.textInfo}>{labelProduct.title}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            {labelStoer.title && (
              <LottieView
                source={
                  labelStoer.type === "ok"
                    ? require("../assets/Jsons/check1.json")
                    : require("../assets/Jsons/unCheck.json")
                }
                autoPlay
                loop={false} // اجرای انیمیشن بدون حالت لوپ
                style={{ width: wp(9.1666), height: hp(4.6089) }}
                speed={4}
              />
            )}

            <Text style={styles.textInfo}>{labelStoer.title}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            {labelNahveTasvie.title && (
              <LottieView
                source={
                  labelNahveTasvie.type === "ok"
                    ? require("../assets/Jsons/check1.json")
                    : require("../assets/Jsons/unCheck.json")
                }
                autoPlay
                loop={false} // اجرای انیمیشن بدون حالت لوپ
                style={{ width: wp(9.1666), height: hp(4.6089) }}
                speed={4}
              />
            )}
            <Text style={styles.textInfo}>{labelNahveTasvie.title}</Text>
          </View>

          <View style={{ flexDirection: "row-reverse" }}>
            {labelCategory.title && (
              <LottieView
                source={
                  labelCategory.type === "ok"
                    ? require("../assets/Jsons/check1.json")
                    : require("../assets/Jsons/unCheck.json")
                }
                autoPlay
                loop={false} // اجرای انیمیشن بدون حالت لوپ
                style={{ width: wp(9.1666), height: hp(4.6089) }}
                speed={4}
              />
            )}

            <Text style={styles.textInfo}>{labelCategory.title}</Text>
          </View>
        </View>
      )}

      {/* <Text style={styles.text}>UpdateSystem</Text>
      <Text style={styles.text}>height:{height} </Text>
      <Text style={styles.text}>width:{width} </Text> */}

      {(isLoadingProduct ||
        isLoadingStores ||
        isLoadingCategory ||
        isLoadingNahveTasvie ||
        isLoadingCustomer ||
        isLoadingCustomerTour) && <LoadingIndicator />}
    </View>
  );
};

export default UpdateSystem;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  textBtn: {
    color: "#000",
    fontFamily: "Vazir",
  },
  textInfo: {
    color: "#ccc",
    fontFamily: "Vazir",
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
  },
  viewInfo: {
    position: "absolute",
    top: hp(4.1),
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 5,
  },
  btn: {
    backgroundColor: colors.btn1,
    paddingVertical: hp(3.0726),
    paddingHorizontal: wp(6.1111),
    borderRadius: 5,
    flexDirection: "row-reverse",
  },
  btnReste: {
    backgroundColor: "red",
    padding: 5,
    borderRadius: 5,
    flexDirection: "row-reverse",
    marginTop: 20,
    marginBottom: 10,
  },
  icon: {
    marginLeft: wp(1.2731),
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
