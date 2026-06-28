import React, { useRef, useState } from "react";
import { TouchableWithoutFeedback } from "react-native";
import { View, TextInput, Animated, StyleSheet } from "react-native";

const FloatingLabelInput = ({ label, ...props }) => {
  const [isFocused, setIsFocused] = useState(false);
  const animatedValue = new Animated.Value(props.value ? 1 : 0);
  const textInputRef = useRef(null); // ایجاد مرجع
  const handleFocus = () => {
    setIsFocused(true);
    Animated.timing(animatedValue, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleBlur = () => {
    setIsFocused(false);
    Animated.timing(animatedValue, {
      toValue: props.value || isFocused ? 1 : 0,
      duration: 200,
      useNativeDriver: false,
    }).start();

    if (props.onBlur) {
      props.onBlur(); // اضافه کردن فراخوانی تابع onBlur از ورودی‌های کامپوننت
    }
  };

  const labelStyle = {
    position: "absolute",

    right: 10,
    top: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [24, -7],
    }),
    fontSize: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: [16, 12],
    }),
    color: animatedValue.interpolate({
      inputRange: [0, 1],
      outputRange: ["#aaa", "#ccc"], // تغییر رنگ برچسب در حالت فوکوس
    }),

    backgroundColor: props.value ? "#454545" : "transparent",
    borderWidth: props.value ? 1 : 0,
    borderColor: props.value ? "#ccc" : "transparent",
    padding: props.value ? 5 : 0,
    borderRadius: props.value ? 5 : 0,
  };

  return (
    <View style={{ paddingTop: 18, marginTop: 18 }}>
      <TextInput
        {...props}
        ref={textInputRef}
        style={[
          styles.input,
          {
            borderColor: props.error
              ? "#F00"
              : props.value
              ? "#F3AA60"
              : "#ccc",

            borderWidth: isFocused ? 2 : 1,
          },
        ]}
        onFocus={handleFocus}
        onBlur={handleBlur}
      />
      <TouchableWithoutFeedback onPress={() => textInputRef.current.focus()}>
        <Animated.Text style={labelStyle}>{label}</Animated.Text>
      </TouchableWithoutFeedback>
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: "#ccc",

    color: "#fff",
    fontSize: 14,
    fontFamily: "Vazir",
    paddingVertical: 5,
    paddingHorizontal: 10, // تغییر این خط به paddingHorizontal: 0
    textAlign: "right", // اضافه کردن این خط
  },
});

export default FloatingLabelInput;
