import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import * as Location from "expo-location";
import { StatusBar } from "expo-status-bar";
import { Alert, StyleSheet, Text, View } from "react-native";
import LoginScreen from "./screens/LoginScreen";
import CustomerAccountBalance from "./screens/Reports/CustomerAccountBalance";
import Invoice from "./screens/Reports/Invoice";
import { useFonts } from "expo-font";
import MainScreen from "./screens/MainScreen";
import Factors from "./screens/Report_Froosh/Factors";
import Drawer from "./menus/Drawer";
import FacotrBody from "./screens/Report_Froosh/FacotrBody";
import BazaryabHeader from "./screens/Reports/BazaryabHeader";
import MandeSeni from "./screens/Reports/MandeSeni";
import MoghayeratResSef from "./screens/Reports/MoghayeratResSef";
import MojodiKala from "./screens/Reports/MojodiKala";
import KartexKala from "./screens/Reports/KartexKala";
import SplashScreen from "./config/SplashScreen";
import MandeHesab from "./screens/Reports/MandeHesab";
import Order from "./screens/OrderScreen/Order";
import { useEffect } from "react";
import { createTableCustomer } from "./config/localDatabase";
import {
  createTableProduct,
  dropProducts,
} from "./config/database/ProductsDatabase";
import {
  alterOrderColumns,
  createTableOrder,
  dropOrder,
  getAllOrderDet,
} from "./config/database/OrderTable";
import OrdersList from "./screens/OrderScreen/OrderList";
import TestLocation from "./screens/TestLocation";
import UpdateSystem from "./screens/UpdateSystem";
import NewCustomer from "./screens/OrderScreen/NewCustomer";
import { createTableCastomerGroup } from "./config/database/CustomerGroupTable";
import { UserProvider } from "./config/context/UserContext";
import { createTableLocation } from "./config/database/locationTable";
import TestGps from "./screens/TestGps";
import { createTableVisitors } from "./config/database/VisitorTable";
import AdminPanel from "./config/AdminPanel";
import { createTableServerIP } from "./config/database/ServerIp";
import { UrlProvider, useurlContext } from "./config/context/UrlContext";
import TestGps2 from "./screens/TestGps2";
import { LocationProvider } from "./config/context/LocationContext";
import OrderServerReport from "./screens/Reports/OrderServerReport";
import NotOrdering from "./screens/OrderScreen/NotOrdering";
import { createTableLastStateOfOrder } from "./config/database/LastStateOfOrder";
import VisitorPerformancce from "./screens/Reports/VisitorPerformancce";
import { createTableCustomerTour } from "./config/database/CustomersRout";
import VisitProduct from "./screens/OrderScreen/VisitProduct";
import { createTableCategory } from "./config/database/CategoryTable";
import { createTableProductsVisit } from "./config/database/ProductsVisit";
import HadafFroosh from "./screens/Reports/HadafFroosh";
import VisitorRoute from "./screens/Reports/VisitorRoute";
import TestLocationTrackingTemp from "./TestLocationTrackingTemp";
import BargashtFroosh from "./screens/Report_Froosh/BargashtFroosh";
import BarFrooshBody from "./screens/Report_Froosh/BarFrooshBody";

import PanelSarparast from "./screens/PanelControlFroosh/PanelSarparast";
import ListAghlamOrder from "./screens/PanelControlFroosh/ListAghlamOrder";
import PanelModirFroosh from "./screens/PanelControlFroosh/PanelModirFroosh";
import { createTableNahveTasvie } from "./config/database/NahveTasvieTable";
import ChequeBanafsh from "./screens/ReportDp/ChequeBanafsh";
import ElamieCheckBargashti from "./screens/ReportDp/ElamieCheckBargashti";
import SettingScreen from "./setting/SettingScreen";
import PriceList from "./screens/Reports/PriceList";
import { setJSExceptionHandler } from "react-native-exception-handler";
import ViewMasir from "./screens/Reports/ViewMasir";

import DebugLogsScreen from "./logFiles/DebugLogsScreen";
import "./logFiles/axiosSetup"; // Axios interceptors را فعال می‌کنه
import "./logFiles/errorHandler"; // Global JS Error Handler را فعال می‌کنه
export default function App() {
  const Stack = createNativeStackNavigator();

  const [fontsLoaded] = useFonts({
    Vazir: require("./assets/fonts/Vazir.ttf"),
    Yekan: require("./assets/fonts/Yekan.ttf"),
  });
  useEffect(() => {
    console.log("sttttttttttttttttttttttttttttttttttartttttttttttttttttt");
    //dropOrder();
    //dropProducts();
    createTableServerIP();
    createTableCustomer();
    createTableCustomerTour();
    createTableProduct();
    createTableOrder();
    createTableCastomerGroup();
    createTableLocation();
    createTableVisitors();
    createTableLastStateOfOrder();
    createTableCategory();
    createTableProductsVisit();
    createTableNahveTasvie();
    console.log("Alter");

    alterOrderColumns();
  }, []);

  if (!fontsLoaded) {
    return null; // یا میتونی یه SplashScreen نشون بدی
  }

  return (
    <UrlProvider>
      <UserProvider>
        <LocationProvider>
          <TestLocationTrackingTemp />
          <NavigationContainer>
            <Stack.Navigator
              screenOptions={{ headerShown: false }}
              initialRouteName="Login"
            >
              <Stack.Screen
                name="Login"
                component={LoginScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen name="Drawer" component={Drawer} />
              <Stack.Screen
                name="CustomerAccountBalance"
                component={CustomerAccountBalance}
              />
              <Stack.Screen
                name="Splash"
                component={SplashScreen}
                options={{ headerShown: false }}
              />
              <Stack.Screen name="SettingScreen" component={SettingScreen} />
              <Stack.Screen name="MandeHesab" component={MandeHesab} />
              <Stack.Screen name="NewCustomer" component={NewCustomer} />
              <Stack.Screen name="TestLocation" component={TestLocation} />
              <Stack.Screen name="TestGps" component={TestGps} />
              <Stack.Screen name="TestGps2" component={TestGps2} />
              <Stack.Screen name="Invoice" component={Invoice} />
              <Stack.Screen name="MainScreen" component={MainScreen} />
              <Stack.Screen name="Factors" component={Factors} />
              <Stack.Screen name="BargashtFroosh" component={BargashtFroosh} />
              <Stack.Screen name="FacotrBody" component={FacotrBody} />
              <Stack.Screen name="BarFrooshBody" component={BarFrooshBody} />
              <Stack.Screen name="LoginScreen" component={LoginScreen} />
              <Stack.Screen name="BazaryabHeader" component={BazaryabHeader} />
              <Stack.Screen name="MandeSeni" component={MandeSeni} />
              <Stack.Screen name="ChequeBanafsh" component={ChequeBanafsh} />
              <Stack.Screen name="PriceList" component={PriceList} />
              <Stack.Screen name="ViewMasir" component={ViewMasir} />

              <Stack.Screen
                name="DebugLogsScreen"
                component={DebugLogsScreen}
              />
              <Stack.Screen
                name="ElamieCheckBargashti"
                component={ElamieCheckBargashti}
              />
              <Stack.Screen name="NotOrdering" component={NotOrdering} />
              <Stack.Screen name="VisitProduct" component={VisitProduct} />
              <Stack.Screen name="HadafFroosh" component={HadafFroosh} />
              <Stack.Screen name="PanelSarparast" component={PanelSarparast} />
              <Stack.Screen
                name="PanelModirFroosh"
                component={PanelModirFroosh}
              />
              <Stack.Screen
                name="ListAghlamOrder"
                component={ListAghlamOrder}
              />

              <Stack.Screen name="VisitorRoute" component={VisitorRoute} />

              <Stack.Screen
                name="VisitorPerformancce"
                component={VisitorPerformancce}
              />
              <Stack.Screen
                name="OrderServerReport"
                component={OrderServerReport}
              />
              <Stack.Screen
                name="MoghayeratResSef"
                component={MoghayeratResSef}
              />
              <Stack.Screen name="MojodiKala" component={MojodiKala} />
              <Stack.Screen name="KartexKala" component={KartexKala} />
              <Stack.Screen name="Order" component={Order} />
              <Stack.Screen name="OrdersList" component={OrdersList} />
              <Stack.Screen name="UpdateSystem" component={UpdateSystem} />
              <Stack.Screen name="AdminPanel" component={AdminPanel} />
              <Stack.Screen
                name="TestLocationTrackingTemp"
                component={TestLocationTrackingTemp}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </LocationProvider>
      </UserProvider>
    </UrlProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
