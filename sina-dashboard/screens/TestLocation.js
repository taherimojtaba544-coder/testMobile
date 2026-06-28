import React, { useEffect, useState } from "react";
import { View, Text, FlatList } from "react-native";
import LocationHelper from "../config/LocationHelper ";

const TestLocation = () => {
  const [locations, setLocations] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const hasPermission = await LocationHelper.requestLocationPermission();

      if (hasPermission) {
        const { latitude, longitude } =
          await LocationHelper.getCurrentLocation();
        LocationHelper.saveLocationToDatabase(latitude, longitude);

        const fetchedLocations =
          await LocationHelper.fetchLocationsFromDatabase();
        setLocations(fetchedLocations);
      }
    };
    // ایجاد جدول دیتابیس اگر وجود نداشته باشد
    LocationHelper.createTable();
    fetchData();

    // شروع ردیابی با فاصله زمانی 30 ثانیه
    const trackingInterval = 10000; // 10 seconds
    const intervalId = LocationHelper.startLocationTracking(trackingInterval);

    // Clear the interval when the component unmounts
    return () => {
      clearInterval(intervalId);
    };
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text>Location tracking is active...</Text>
      <FlatList
        data={locations}
        keyExtractor={(item, index) => index.toString()}
        renderItem={({ item, index }) => (
          <View
            style={{
              backgroundColor: "#ccc",
              borderRadius: 5,
              padding: 5,
              marginBottom: 5,
            }}
          >
            <Text>
              {index.toString()}, Latitude: {item.latitude}, Longitude:{" "}
              {item.longitude}
            </Text>
          </View>
        )}
      />
    </View>
  );
};

export default TestLocation;
