import { StyleSheet, Text, View } from "react-native";
import React from "react";
import Animated, { FadeInUp, FadeOutUp } from "react-native-reanimated";

import Icon from "react-native-vector-icons/MaterialIcons";

const ToastNotification = (props) => {
  let backgroundColor = "";
  let color = "";
  if (props.type == "info") {
    backgroundColor = "#1B9C85";
    color = "#F6F4F4";
  } else if (props.type == "warning") {
    (backgroundColor = "#FFA559"), (color = "#454545");
  } else if (props.type == "check-circle") {
    //success
    backgroundColor = "#1B9C85";
    color = "#F6F4F4";
  } else if (props.type == "close") {
    //Error
    backgroundColor = "#C51605";
    color = "#F6F4F4";
  }

  return (
    <Animated.View
      entering={FadeInUp}
      exiting={FadeOutUp}
      style={{
        top: 20,
        left: 25,
        backgroundColor: backgroundColor,
        position: "absolute",
        width: "90%",
        borderRadius: 5,
        padding: 10,
        flexDirection: "row",
        justifyContent: "flex-end",
        alignItems: "center",
        shadowColor: "#003049",
        shadowOpacity: 0.4,
        shadowRadius: 2,
        shadowOffset: { width: 0, height: 1 },
        elevation: 2,
        zIndex: 1000,
      }}
    >
      <View>
        <Text
          style={{
            color: color,
            fontWeight: "bold",
            marginRight: 10,
            fontSize: 16,
            fontFamily: "Vazir",
          }}
        >
          {props.text1}
        </Text>
        <Text
          style={{
            color: color,
            fontWeight: "500",
            marginRight: 10,
            fontSize: 14,
            fontFamily: "Vazir",
          }}
        >
          {props.text2}
        </Text>
      </View>
      <Icon name={props.type} size={30} color={color} />
    </Animated.View>
  );
};

export default ToastNotification;

const styles = StyleSheet.create({});
