import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useState } from "react";
import { TouchableWithoutFeedback } from "react-native";
import {
  MaterialCommunityIcons,
  AntDesign,
  Ionicons,
} from "@expo/vector-icons";
import colors from "../config/colors";
import AppText from "./AppText";
import { Modal } from "react-native";
import { Button } from "react-native";
import { FlatList } from "react-native";

const AppPicker = ({
  icon,
  items,
  onSelectedItem,
  placeholder,
  selectedItem,
  countCol,
  width,
  style,
  selectedTextStyle,
  editable,
}) => {
  const [modalVisible, setModalVisible] = useState(false);
  const editableAppPicker = editable !== undefined ? editable : true;
  console.log("editable", editable);
  console.log(items);

  return (
    <>
      <TouchableWithoutFeedback
        onPress={() => {
          if (editableAppPicker) setModalVisible(true);
        }}
      >
        <View style={style || styles.container}>
          <MaterialCommunityIcons
            name="chevron-down"
            size={24}
            color={colors.medium}
            style={styles.icon}
          />
          {selectedItem ? (
            <TouchableOpacity>
              <Ionicons
                name="close-sharp"
                size={24}
                color={colors.danger}
                style={styles.icon}
                onPress={() => {
                  if (editableAppPicker) {
                    console.log("0000000000000000000000000");
                    selectedItem = "";
                    onSelectedItem(selectedItem);
                  }
                }}
              />
            </TouchableOpacity>
          ) : (
            <></>
          )}

          <AppText style={[styles.text, selectedTextStyle]}>
            {selectedItem ? selectedItem.label : placeholder}
          </AppText>

          {icon && (
            <MaterialCommunityIcons
              name={icon}
              size={26}
              color={colors.medium}
              style={styles.icon}
            />
          )}
        </View>
      </TouchableWithoutFeedback>

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalContainer}>
          <View style={styles.modal}>
            <View
              style={{
                position: "absolute",
                left: 5,
                top: 5,
              }}
            >
              <AntDesign
                name="close"
                size={24}
                color="red"
                onPress={() => setModalVisible(false)}
              />
            </View>

            <FlatList
              data={items}
              keyExtractor={(item) => item.value.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.rowItem, { width: width }]}
                  onPress={() => {
                    setModalVisible(false);
                    onSelectedItem(item);
                  }}
                >
                  <AppText
                    style={{
                      padding: 5,
                      fontFamily: "Vazir",
                      textAlign: "right",
                    }}
                  >
                    {item.label}
                  </AppText>
                </TouchableOpacity>
              )}
              numColumns={countCol}
            />
          </View>
        </View>
      </Modal>
    </>
  );
};

export default AppPicker;

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.ligth,
    borderRadius: 25,
    flexDirection: "row",
    width: "90%",
    padding: 10,
    marginVertical: 10,
  },

  icon: {
    marginRight: 10,
  },
  text: { flex: 1, fontFamily: "Vazir", marginRight: 5, textAlign: "right" },
  modal: {
    width: "90%",
    borderRadius: 10,
    padding: 15,
    // alignItems: "center",
    backgroundColor: colors.modal,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(79,112,156,0.5)",
  },
  rowItem: {
    borderBottomWidth: 0.4,
    borderBottomColor: "#BBAB8C",
    padding: 5,
    fontFamily: "Vazir",
  },
});
