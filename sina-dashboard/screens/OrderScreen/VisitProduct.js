import {
  Button,
  StyleSheet,
  Text,
  TextInput,
  View,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useState } from "react";
import colors from "../../config/colors";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import {
  Ionicons,
  AntDesign,
  Octicons,
  MaterialIcons,
  FontAwesome,
} from "@expo/vector-icons";
import {
  createTableProduct,
  deleteAllProduct,
  dropProducts,
  getAllProducts,
  getProducts,
} from "../../config/database/ProductsDatabase";
import { useNavigation } from "@react-navigation/native";
import { FlatList } from "react-native-gesture-handler";
import { Image } from "react-native";
import { useurlContext } from "../../config/context/UrlContext";

import { getAllCategory } from "../../config/database/CategoryTable";
import {
  createTableProductsVisit,
  deleteAllProductsVisit,
  deleteProductVisit,
  dropProductsVisit,
  getProductsVisit,
  getProductsVisitJoinProduct,
  insertProductsVisit,
} from "../../config/database/ProductsVisit";
import ToastNotification from "../../config/ToastNotification";

const VisitProduct = ({ route }) => {
  const navigation = useNavigation();
  const { urlProductImage } = useurlContext();
  const { itemSend } = route.params;
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [productList, setProductList] = useState([]);
  const [filteredProductList, setFilteredProductList] = useState(productList);
  const [productVisitInDb, setProductVisitInDb] = useState([]);
  const [selectedItem, setSelectedItem] = useState([]);
  const [categoryList, setCategoryList] = useState([]);
  const [showNotify, setShowNotify] = useState(false);

  const Header = () => {
    return (
      <View style={styles.header}>
        <Text style={styles.txtHeader}>ویزیت کالا</Text>

        <Ionicons
          name="arrow-back-circle-sharp"
          size={hp(4)}
          color="#DFD7BF"
          style={{ position: "absolute", top: hp(0.64), left: wp(2.83) }}
          onPress={() => navigation.goBack()}
        />
        <AntDesign
          name="home"
          size={hp(4)}
          color="#DFD7BF"
          style={{ position: "absolute", top: hp(0.64), right: wp(2.83) }}
          onPress={() => navigation.navigate("Drawer")}
        />
      </View>
    );
  };
  const Header2 = () => {
    return (
      <View style={styles.header2}>
        <View style={{ flexDirection: "row-reverse" }}>
          <Text style={styles.txtHeader2}> عنوان مشتری : </Text>
          <Text style={styles.txtHeader2}>{itemSend.codeTafzil}</Text>
          <Text style={[styles.txtHeader2, { flex: 1 }]} numberOfLines={2}>
            -{itemSend.title}
          </Text>
        </View>
      </View>
    );
  };
  const getproductsList = () => {
    console.log("22222222");
    // getProducts(itemSend.codeTabaghe, (item) => {
    //   setProductList(item);
    //   setFilteredProductList(item);
    //   console.log("codetabaghe", itemSend.codeTabaghe);
    // });
    getProductsVisitJoinProduct(
      itemSend.codeTafzil,
      itemSend.codeTabaghe,
      (item) => {
        setProductList(item);
        setFilteredProductList(item);
      }
    );
    getProductsVisit(itemSend.codeTafzil, (item) => {
      setProductVisitInDb(item);
    });
  };
  const getCategory = () => {
    getAllCategory((item) => {
      setCategoryList(item);
    });
  };
  useEffect(() => {
    console.log("eff");
    getproductsList();
    getCategory();
  }, []);
  const handeleShrhUpdate = (text, productCode) => {
    console.log(text);
    console.log(productCode);
    const changeList = [...filteredProductList];
    const list = changeList.find((a) => a.productCode === productCode);
    list.sharh = text;
    setFilteredProductList(changeList);
  };
  const handleCheckBoxToggle = (productCode) => {
    const checkedList = [...filteredProductList];
    const list = checkedList.find((a) => a.productCode === productCode);
    list.checked = !list.checked;
    list.sharh = "";
    list.customerCode = itemSend.codeTafzil;
    setFilteredProductList(checkedList);

    // setProductList((prevData) =>
    //   prevData.map((item) =>
    //     item.productCode === productCode
    //       ? { ...item, checked: !item.checked }
    //       : item
    //   )
    // );
    // setFilteredProductList((prevData) =>
    //   prevData.map((item) =>
    //     item.productCode === productCode
    //       ? { ...item, checked: !item.checked }
    //       : item
    //   )
    // );
  };
  const filterProduct = (Code_category) => {
    setSelectedCategory(Code_category);
    const filteredItems = productList.filter(
      (item) => item.code_category == Code_category
    );

    setFilteredProductList(filteredItems);
  };
  const renderItem = ({ item }) => {
    return (
      <View style={[styles.item, { padding: 5 }]}>
        <View
          style={{
            flexDirection: "row-reverse",
            justifyContent: "space-between",
          }}
        >
          <View style={{ marginLeft: 5, flex: 1 }}>
            <Image
              source={{
                uri: urlProductImage + item.imageUrl,
              }}
              style={[styles.imageProduct, { flex: 1 }]}
              resizeMode="center"
            />
          </View>
          <View
            style={{
              flex: 3,
              alignItems: "flex-end",
            }}
          >
            <View
              style={[
                styles.textHeader,
                {
                  width: "100%",
                  justifyContent: "space-between",
                },
              ]}
            >
              <View style={styles.textHeader}>
                <Text style={styles.itemTextHeader}>کد کالا :</Text>
                <Text style={styles.itemTextNumber}>{item.productCode}</Text>
              </View>
              <TouchableOpacity
                style={{ flexDirection: "row-reverse", alignItems: "center" }}
                onPress={() => {
                  console.log(item.productCode);
                  handleCheckBoxToggle(item.productCode);
                }}
              >
                <View
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 5,
                    borderWidth: 1,
                    borderColor: "orange",
                    // backgroundColor: item.checked ? "blue" : "transparent",
                    marginRight: 8,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                  {item.checked && (
                    <Octicons name="check" size={24} color="#FFEA20" />
                  )}
                </View>
              </TouchableOpacity>
            </View>
            <View style={styles.textHeader}>
              <Text
                style={[
                  styles.itemTextHeader,
                  {
                    alignSelf: "center",
                  },
                ]}
              >
                عنوان کالا :
              </Text>
              <Text
                numberOfLines={2}
                style={[
                  styles.itemText,
                  {
                    flex: 1,
                    borderRadius: 10,
                    padding: 5,
                  },
                ]}
              >
                {item.productName}
              </Text>
            </View>
            <View style={styles.textHeader}>
              <Text style={styles.itemTextHeader}>فی کالا :</Text>
              <Text style={styles.itemTextNumber}>{item.basePrice}</Text>
            </View>

            <View style={styles.textHeader}>
              <Text style={styles.itemTextHeader}>موجودی کالا :</Text>
              <Text style={styles.itemTextNumber}>{item.remaining}</Text>
            </View>

            {item.checked && (
              <TextInput
                value={item.sharh}
                onChangeText={(text) =>
                  handeleShrhUpdate(text, item.productCode)
                }
                placeholder="توضیحات "
                placeholderTextColor="#ccc"
                style={{
                  backgroundColor: "#F3F8FF",
                  width: "90%",
                  borderRadius: 10,
                  padding: 5,
                }}
              />
            )}
          </View>
        </View>
      </View>
    );
  };
  const renderItemCategory = ({ item }) => {
    return (
      <TouchableOpacity
        style={[
          styles.categoryItem,
          {
            backgroundColor:
              selectedCategory === item.Code_category ? "#191919" : "#1B4242",
          },
        ]}
        onPress={() => {
          filterProduct(item.Code_category);
        }}
      >
        <Text style={styles.txtCategoryitem}>{item.Name_category}</Text>
      </TouchableOpacity>
    );
  };
  return (
    <View style={styles.container}>
      <Header />
      <Header2 />
      <View style={styles.body}>
        <View
          style={{
            backgroundColor: "#607274",
            marginVertical: 10,
            borderRadius: 15,
            padding: 5,
          }}
        >
          <View
            style={{
              // backgroundColor: "#637E76",
              padding: 2,
              paddingHorizontal: 5,
              marginTop: 2,
              borderRadius: 25,
              flexDirection: "row-reverse",
              justifyContent: "space-between",
            }}
          >
            <Text style={styles.txtHeaderCategory}>دسته بندی محصولات</Text>
            <TouchableOpacity
              style={{
                flexDirection: "row-reverse",
                justifyContent: "center",
                alignItems: "center",
                borderRadius: 10,
                paddingHorizontal: 5,
                backgroundColor: selectedCategory === 0 ? "#000" : "#607274",
              }}
              onPress={() => {
                setSelectedCategory(0);
                setFilteredProductList(productList);
              }}
            >
              <Text style={styles.txtHeaderCategory}> نمایش همه</Text>
              <AntDesign name="left" size={16} color="#F3F8FF" />
            </TouchableOpacity>
          </View>
          <FlatList
            data={categoryList}
            keyExtractor={(item) => item.Code_category}
            renderItem={renderItemCategory}
            horizontal
            inverted
          />
        </View>
        <FlatList
          data={filteredProductList}
          keyExtractor={(item) => item.productCode}
          renderItem={renderItem}
        />
      </View>
      <View style={styles.footer}>
        <TouchableOpacity
          style={{
            flex: 1,
            borderRadius: 15,
            justifyContent: "center",
            alignItems: "center",
            backgroundColor: colors.btn2,
            padding: 10,
          }}
          onPress={() => {
            console.log("------------------------------------");
            // console.log(filteredProductList);
            const selectedList = productList.filter((x) => x.checked);
            setProductVisitInDb(selectedList);
            deleteProductVisit(itemSend.codeTafzil);
            selectedList.map((item) => {
              insertProductsVisit(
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
                item.code_category,
                item.customerCode,
                item.sharh
              );
            });
            setShowNotify(true);
            setTimeout(() => {
              setShowNotify(false);
            }, 2000);
            console.log(selectedList);
          }}
        >
          <Text style={{ fontFamily: "Vazir" }}>ثبت ویزیت کالا</Text>
        </TouchableOpacity>
      </View>
      {showNotify && (
        <ToastNotification
          type="check-circle"
          text1="توجه"
          text2="ویزیت کالا ثبت گردید"
        />
      )}
    </View>
  );
};

export default VisitProduct;

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.primary,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    height: "100%",
  },
  body: {
    flex: 1,

    backgroundColor: "#454545",
    marginVertical: hp(1.283),
    borderRadius: 10,
    paddingHorizontal: 10,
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
    backgroundColor: "#454545",
    paddingVertical: hp(1.94),
    paddingHorizontal: wp(3.85),
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  header2: {
    backgroundColor: "#454545",
    paddingVertical: hp(1.94),
    paddingHorizontal: wp(3.85),
    width: "100%",

    borderRadius: 4,
    marginTop: 5,
  },
  imageProduct: {
    borderRadius: 10,
    backgroundColor: "#3D3B40",
  },
  txtHeader: {
    color: "#fff",
    fontWeight: "500",
    fontSize: wp(3.85),
    fontFamily: "Vazir",
  },
  txtHeader2: {
    color: "#ccc",
    fontWeight: "500",
    fontSize: wp(3),
    fontFamily: "Vazir",
  },
  item: {
    padding: 5,
    borderRadius: 15,
    borderColor: "#FFB84C",
    borderWidth: 1,
    marginTop: 5,
  },
  textHeader: {
    flexDirection: "row-reverse",
  },
  itemTextHeader: {
    color: "#B2A59B",
    fontFamily: "Vazir",
    fontSize: wp(3),
  },
  itemTextNumber: {
    color: "#DED0B6",
    fontFamily: "Yekan",
    fontSize: wp(3),
  },
  itemText: {
    color: "#DED0B6",
    fontFamily: "Vazir",
    fontSize: wp(3),
  },
  txtHeaderCategory: {
    color: "#F3F8FF",
    fontFamily: "Vazir",
    fontWeight: "500",
  },
  txtCategoryitem: {
    color: "#fff",
    fontFamily: "Vazir",
  },
  categoryItem: {
    backgroundColor: "#1B4242",
    borderRadius: 15,
    padding: 15,
    margin: 5,
    alignItems: "center",
    justifyContent: "center",
  },
});
