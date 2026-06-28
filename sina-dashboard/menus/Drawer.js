import {
  DrawerItemList,
  createDrawerNavigator,
} from "@react-navigation/drawer";
import "react-native-gesture-handler";
import {
  BackHandler,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React from "react";
import { useNavigation } from "@react-navigation/native";

import CustomerAccountBalance from "../screens/Reports/CustomerAccountBalance";
import Factors from "../screens/Report_Froosh/Factors";
import MainScreen from "../screens/MainScreen";

import Ionicons from "react-native-vector-icons/Ionicons";
import { MaterialIcons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

const Drower = createDrawerNavigator();
const Drawer = (props) => {
  console.log("DDDDDDDDRRRRRRRRRRRRRRRRRRRRRRRRRRRR");
  const navigation = useNavigation();
  const handleMenuClick = () => {
    const params = {
      showAll: true,
      isModalVisible1: true,
    };
    navigation.navigate("MainScreen2", params);
  };
  const removeArrayData = async () => {
    try {
      await AsyncStorage.removeItem("@userInfoTemp");
      const isclear = await AsyncStorage.removeItem("@PassWord")
        .then(() => {
          navigation.navigate("LoginScreen");
          console.log("آرایه با موفقیت حذف شد.");
        })
        .catch((err) => console.log("خطا در حذف آرایه:", err));
    } catch (error) {
      console.log("خطا در حذف آرایه:", error);
    }
  };
  return (
    <Drower.Navigator
      // initialRouteName="Home"
      drawerContent={(props) => {
        return (
          <SafeAreaView>
            <View style={{ height: "100%" }}>
              <View
                style={{
                  height: 200,
                  width: "100%",
                  justifyContent: "center",
                  alignItems: "center",
                  backgroundColor: "#454542",
                }}
              >
                <Image
                  source={require("../assets/t1.jpg")}
                  style={{
                    height: "100%",
                    width: "100%",
                    borderBottomLeftRadius: 50,
                  }}
                  resizeMode="cover"
                />
              </View>
              <DrawerItemList {...props} />

              <View
                style={{
                  flex: 1,
                  justifyContent: "flex-end",
                  paddingBottom: 25,
                }}
              >
                <View
                  style={{
                    backgroundColor: "#686D76",
                    height: 1,
                    marginBottom: 10,
                  }}
                ></View>
                <TouchableOpacity
                  style={{
                    flexDirection: "row-reverse",
                    marginBottom: 10,
                  }}
                  onPress={() => {
                    navigation.navigate("SettingScreen");
                  }}
                >
                  <Ionicons
                    name="settings-outline"
                    size={24}
                    color="#ccc"
                    style={{ marginRight: 45 }}
                  />

                  <Text
                    style={{
                      color: "#ccc",
                      marginRight: 10,
                      fontFamily: "Vazir",
                    }}
                  >
                    تنظیمات
                  </Text>
                </TouchableOpacity>
                <View
                  style={{
                    backgroundColor: "#686D76",
                    height: 1,
                    marginBottom: 10,
                  }}
                ></View>
                <TouchableOpacity
                  style={{
                    flexDirection: "row-reverse",
                  }}
                  onPress={() => {
                    removeArrayData();
                  }}
                >
                  <MaterialIcons
                    name="logout"
                    size={24}
                    color="#ccc"
                    style={{ marginRight: 45 }}
                  />
                  <Text
                    style={{
                      color: "#ccc",
                      marginRight: 10,
                      fontFamily: "Vazir",
                    }}
                  >
                    خروج
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>
        );
      }}
      screenOptions={{
        headerShown: false,
        drawerStyle: {
          backgroundColor: "#454545",
          width: 280,
        },
        headerStyle: {
          backgroundColor: "#454545",
        },
        headerTintColor: "#fff",
        headerTitleStyle: { fontWeight: "bold" },
        drawerActiveTintColor: "blue",
        drawerLabelStyle: {
          color: "#fff",
        },
      }}
    >
      <Drower.Screen
        initialParams={{ showAll: false, isModalVisible1: false }}
        name="MainScreen"
        options={{
          drawerLabel: ({ focused, color }) => (
            <View style={styles.menuLayout}>
              <Ionicons name="ios-home-outline" size={24} color="#ccc" />
              <Text style={styles.menu}>صفحه اصلی</Text>
            </View>
          ),
        }}
        component={MainScreen}
      />

      <Drower.Screen
        name="CustomerAccountBalance"
        options={{
          drawerLabel: ({ focused, color }) => (
            <View style={styles.menuLayout}>
              <Ionicons name="albums-outline" size={24} color="#ccc" />
              <Text style={styles.menu}>مانده حساب مشتریان</Text>
            </View>
          ),
        }}
        component={CustomerAccountBalance}
      />
      <Drower.Screen
        //  initialParams={{ showAll: true, isModalVisible: true }}
        name="MainScreen2"
        options={{
          drawerLabel: ({ focused, color }) => (
            <TouchableOpacity onPress={() => handleMenuClick()}>
              <View style={styles.menuLayout}>
                <Ionicons
                  name="newspaper-outline"
                  size={24}
                  color="#ccc"
                  //onPress={handleMenuClick} // فراخوانی تابع در اینجا
                />
                <Text style={styles.menu}>صورتحساب مشتری</Text>
              </View>
            </TouchableOpacity>
          ),
        }}
        component={MainScreen}
      />

      <Drower.Screen
        name="Factors"
        options={{
          drawerLabel: ({ focused, color }) => (
            <View style={styles.menuLayout}>
              <Ionicons name="clipboard-outline" size={24} color="#ccc" />

              <Text style={styles.menu}>فاکتورهای مشتریان</Text>
            </View>
          ),
        }}
        component={Factors}
      />
    </Drower.Navigator>
  );
};

export default Drawer;

const styles = StyleSheet.create({
  menu: {
    marginRight: 10,
    color: "#ccc",
    fontFamily: "Vazir",
  },
  menuLayout: {
    flexDirection: "row-reverse",
    alignItems: "center",
  },
});
