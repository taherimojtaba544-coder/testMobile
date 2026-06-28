import { StyleSheet, Text, View } from "react-native";

import React from "react";
import { useLocation } from "../config/context/LocationContext";

const TestGps2 = () => {
  const { location, errorMsg } = useLocation();

  return (
    <View style={{ marginTop: 45, backgroundColor: "#8ECDDD" }}>
      {errorMsg ? (
        <Text>{errorMsg}</Text>
      ) : location ? (
        <Text>
          موقعیت مکانی:
          {"\n"}
          عرض جغرافیایی: {location.coords.latitude}
          {"\n"}
          طول جغرافیایی: {location.coords.longitude}
          {"\n"}
          تاریخ و ساعت: {new Date(location.timestamp).toLocaleString()}
        </Text>
      ) : (
        <Text>در حال دریافت موقعیت مکانی...</Text>
      )}
    </View>
  );
};

export default TestGps2;

const styles = StyleSheet.create({});
