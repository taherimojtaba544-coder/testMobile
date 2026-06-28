import {
  Image,
  StyleSheet,
  Text,
  View,
  Animated,
  Dimensions,
} from "react-native";
import React, { useEffect, useRef } from "react";
import colors from "./colors";
const { width, height } = Dimensions.get("window");
const SplashScreen = ({ navigation }) => {
  const moveAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(moveAnim, {
        duration: 1000,
        toValue: Dimensions.get("window").width / 1.6,
        delay: 0,
        useNativeDriver: false,
      }),

      Animated.timing(moveAnim, {
        duration: 1000,
        toValue: 0,
        delay: 0,
        useNativeDriver: false,
      }),
    ]).start();
    Animated.timing(fadeAnim, {
      duration: 1000,
      toValue: 1,
      delay: 500,
      useNativeDriver: false,
    }).start(() => {
      setTimeout(() => {
        navigation.replace("LoginScreen");
      }, 1000);
    });
  }, [moveAnim, fadeAnim]);
  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("./../assets/sinalogo.png")}
        style={[styles.image, { opacity: fadeAnim }]}
      />
      <Animated.View
        style={{ flexDirection: "row-reverse", marginLeft: moveAnim }}
      >
        {/* <Animated.Text style={[styles.text]}>انفورماتیک</Animated.Text>
        <Animated.Text style={[styles.text, { opacity: fadeAnim }]}>
          سینا
        </Animated.Text> */}
      </Animated.View>
    </View>
  );
};

export default SplashScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f2f2f7",
    display: "flex",
  },
  image: {
    width: 100,
    height: 100,
    resizeMode: "contain",
  },
  text: {
    fontFamily: "Vazir",

    fontSize: width > 360 ? 22 : 16,
    fontWeight: "600",
    marginTop: 10,
    color: "#827f9f",
  },
});
