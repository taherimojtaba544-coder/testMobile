import React from "react";
import { View, Text, TouchableOpacity, Modal, StyleSheet } from "react-native";
import { Foundation } from "@expo/vector-icons";
import { AntDesign } from "@expo/vector-icons";
const CustomAlert = ({ visible, message, onClose }) => {
  return (
    <Modal visible={visible} transparent>
      <View style={styles.container}>
        <View style={styles.alert}>
          <AntDesign
            name="close"
            size={24}
            color="#F97B22"
            style={{ position: "absolute", top: 10, left: 10 }}
            onPress={onClose}
          />
          <Foundation name="alert" size={34} color="#F97B22" />
          <Text style={{ fontSize: 16, color: "#ccc", marginTop: 10 }}>
            خطا
          </Text>
          <Text style={styles.message}>{message}</Text>
          <View
            style={{
              width: "100%",
              borderTopWidth: 1,
              borderTopColor: "#F97B22",
            }}
          >
            <TouchableOpacity style={styles.button} onPress={onClose}>
              <Text style={styles.buttonText}>بستن</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(255, 235, 235, 0.5)",
  },
  alert: {
    backgroundColor: "#212A3E",
    padding: 20,
    borderRadius: 15,
    width: 180,
    height: 160,
    ustifyContent: "center",
    alignItems: "center",
  },
  message: {
    fontSize: 14,
    marginBottom: 10,
    marginTop: 10,
    color: "#ccc",
  },
  button: {
    //paddingVertical: 10,
    // paddingHorizontal: 20,
    borderRadius: 5,
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
  },
});
export default CustomAlert;
