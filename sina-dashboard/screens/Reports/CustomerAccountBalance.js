import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableHighlight,
  View,
  BackHandler,
} from "react-native";
import React, { useEffect, useState } from "react";
import colors from "../../config/colors";
import axios from "axios";

import { MaterialCommunityIcons } from "@expo/vector-icons";
import { AntDesign } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { useurlContext } from "../../config/context/UrlContext";

const CustomerAccountBalance = ({ navigation }) => {
  const { urlServer } = useurlContext();
  const [dataItem, setData] = useState([]);
  const [filteredData, setFilterData] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [placeHolderText, setPlaceHolderText] = useState("جستجو عنوان مشتری");
  const [isLoadData, setIsLoadData] = useState(true);
  console.log("ooooooooooooooooooooooooooooooo");
  const handleSearch = (text) => {
    if (text) {
      setSearchText(text);
      console.log(selectedOption);
      if (selectedOption === "codeTafzil") {
        setFilterData(
          dataItem.filter((dataItem) => dataItem.codeTafzil.includes(text))
        );
      } else if (selectedOption === "title") {
        setFilterData(
          dataItem.filter((dataItem) => dataItem.title.includes(text))
        );
      } else if (selectedOption === "address") {
        setFilterData(
          dataItem.filter((dataItem) => dataItem.address.includes(text))
        );
      }
    } else {
    }
    setSearchText(text);
    console.log(searchText);
    console.log(text);
    // do something with searchText, like filtering a list
  };

  const clearSearch = () => {
    setSearchText("");
    console.log("load all data");
    setFilterData(dataItem);
    console.warn("Clear Search");
  };

  const getAccountBalance = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("@userInfoTemp");
      if (jsonValue !== null) {
        const object = JSON.parse(jsonValue);
        let db = object.dbName;

        console.log(urlServer + `Invoice/getMandeHesab?dbname=${db}`);
        const { data } = await axios.get(
          urlServer + `Invoice/getMandeHesab?dbname=${db}`
        );
        console.log("///////////////////////////////////");
        setData(data);
        setFilterData(data);
      }
    } catch (error) {
      console.warn("Error");
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      console.log("backkkkkkkkkkkkkkkkkkkkkkkkkkkkkk", isLoadData);
      console.log("Screen is focused(isLoadData)", isLoadData);

      if (isLoadData) {
        getAccountBalance();
        console.log("data load");
      }
      return () => {
        console.log("Screen is Unfocused(isLoadData)", isLoadData);
      };
    }, [isLoadData])
  );

  useEffect(() => {
    const backAction = () => {
      console.log("change isloaddataddddddddddddddddddddddd");
      setIsLoadData(true);
      setData([]);
      setFilterData([]);
      console.log("Screen is Unfocused(isLoadData)", isLoadData);
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, []);

  useEffect(() => {
    console.log("-------------------" + searchText);
  }, [searchText]);
  const handleButtonPress = ({ item }) => {
    setIsLoadData(false);
    console.log("GOOOOOOOOOOO", isLoadData);
    console.log("change isloaddataddddddddddddddddddddddd");
    navigation.navigate("Invoice", {
      codeTafzil: item.codeTafzil,
      title: item.title,
      address: item.address,
      tel: item.tel,
      mande: item.mande,
      vaz: item.vaz,
    });
  };
  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          width: "100%",
          borderRadius: 4,
          backgroundColor: "#4D4D4D",
          marginVertical: 8,
          padding: 5,
          elevation: 10,
        }}
      >
        <View style={styles.item}>
          <Text style={styles.label}>کد مشتری : </Text>
          <Text style={[styles.txtItem, { fontFamily: "Yekan" }]}>
            {item.codeTafzil}
          </Text>
        </View>
        <View style={styles.item}>
          <Text style={styles.label}>عنوان : </Text>
          <Text style={styles.txtItem}>{item.title}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>نشانی : </Text>
          <Text style={styles.txtItem}>{item.address}</Text>
        </View>

        <View style={styles.item}>
          <Text style={styles.label}>شماره تماس : </Text>
          <Text style={styles.txtItem}>{item.tel}</Text>
        </View>

        <View style={{ flexDirection: "row" }}>
          <Text style={[styles.txtItem, { fontSize: 16, marginRight: 10 }]}>
            {item.vaz}
          </Text>
          <Text
            style={[
              styles.txtItem,
              {
                fontSize: 16,
                color: "#E7B10A",
                fontFamily: "Yekan",
              },
            ]}
          >
            {item.mande.toLocaleString()}
          </Text>
          <Text style={[styles.label, { fontSize: 16 }]}>مانده :</Text>
        </View>
        <TouchableHighlight
          onPress={() => {
            console.log(item);
            handleButtonPress({ item });
          }}
          style={{
            backgroundColor: "#FFE4A7",
            width: 150,
            height: 40,
            justifyContent: "center",
            alignItems: "center",

            marginTop: 5,
            borderRadius: 5,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <MaterialCommunityIcons
              name="card-account-details"
              size={24}
              color="#18122B"
            />
            <Text
              style={{
                color: "#18122B",
                fontWeight: "700",
                marginLeft: 5,
                fontFamily: "Vazir",
              }}
            >
              مشاهده صورتحساب
            </Text>
          </View>
        </TouchableHighlight>
      </View>
    );
  };

  const [selectedOption, setSelectedOption] = useState("codeTafzil");
  const options = [
    { label: "جستجو کد مشتری", value: "codeTafzil" },
    { label: "جستجو عنوان مشتری", value: "title" },
    { label: "جستجو آدرس", value: "address" },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.txtHeader}>مانده حساب مشتریان</Text>

        <View style={styles.inputView}>
          <TextInput
            style={styles.input}
            placeholder={placeHolderText}
            placeholderTextColor={colors.placeHolder}
            value={searchText}
            onChangeText={handleSearch}
          />
          <AntDesign name="search1" size={16} color={colors.placeHolder} />
        </View>
      </View>
      <View style={{ height: "100%" }}>
        <FlatList
          data={filteredData}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 100 }}
          //ListFooterComponent={<ActivityIndicator />}
        />
      </View>
    </View>
  );
};

export default CustomerAccountBalance;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.primary,
    padding: 10,
    height: "100%",
  },
  header: {
    backgroundColor: "#454545",
    padding: 15,
    height: 100,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  txtHeader: {
    color: "#fff",
    height: 30,
    fontWeight: "500",
    fontSize: 15,
    fontFamily: "Vazir",
  },
  item: {
    flexDirection: "row-reverse",
  },
  txtItem: {
    color: "white",
    fontFamily: "Vazir",
  },
  label: {
    color: "white",
    width: 80,
    textAlign: "left",
    fontFamily: "Vazir",
  },
  inputView: {
    width: "90%",
    height: 30,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 7,
    flexDirection: "row",
    borderColor: "gray",
    borderWidth: 1,
  },
  input: {
    width: "80%",
    paddingRight: 8,
    fontSize: 13,
    textAlign: "right",
    color: colors.ligth,
  },
});
