import { StyleSheet, Text, View } from "react-native";
import React, { useState } from "react";
import { Button } from "react-native";
import {
  createTableLocation,
  dropTableLocation,
  getDataLocation,
} from "../config/database/locationTable";
import { FlatList } from "react-native";

const TestGps = () => {
  const [dataLOcation, setDataLocation] = useState([]);
  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <Text>{`Timestamp: ${item.timestamp}`}</Text>
      <Text>{`Latitude: ${item.latitude}`}</Text>
      <Text>{`Longitude: ${item.longitude}`}</Text>
      <Text>{`Speed: ${item.speed}`}</Text>
    </View>
  );
  return (
    <View>
      <Text>TestGps</Text>
      <Button
        title="get Data"
        onPress={() => {
          getDataLocation((items) => {
            setDataLocation(items);
          });
        }}
      />
      <Button
        title="Drop Table"
        onPress={() => {
          dropTableLocation();
        }}
      />
      <Button
        title="Create Table"
        onPress={() => {
          createTableLocation();
        }}
      />

      <FlatList
        data={dataLOcation}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
      />
    </View>
  );
};

export default TestGps;

const styles = StyleSheet.create({
  item: {
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
});
