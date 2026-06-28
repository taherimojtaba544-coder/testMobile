import { StyleSheet, Text } from "react-native";
import React from "react";
import colors from "../config/colors";

const AppText = ({ children, style, ...otherProps }) => {
  return (
    <Text style={[styles.defaultStyle.text, style]} {...otherProps}>
      {children}
    </Text>
  );
};

export default AppText;

const styles = StyleSheet.create({
  defaultStyle: {
    fontSize: 18,
    color: colors.dark,
    fontFamily: "Vazir",
  },
});
