import { Modal, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React, { useState } from "react";
import colors from "../config/colors";
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from "react-native-responsive-screen";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import SettingData from "./SettingData";
import VersionModal from "./VersionModal";
const SettingScreen = () => {
  const [showModalVersion, setShowModalVersion] = useState(false);
  const navigation = useNavigation();
  const goToVersionModal = (bool) => {
    setShowModalVersion(bool);
  };
  return (
    <View style={styles.container}>
      <Modal
        visible={showModalVersion}
        transparent={true}
        animationType="fade"
        onRequestClose={() => {
          goToVersionModal(false);
        }}
      >
        <VersionModal changeModalVisible={goToVersionModal} />
      </Modal>

      <View style={styles.header}>
        <Ionicons
          name="arrow-back-circle-sharp"
          size={hp(4)}
          color="#DFD7BF"
          style={{ position: "absolute", top: hp(1.85), left: wp(2.83) }}
          onPress={() => navigation.goBack()}
        />
        <Text style={[styles.txtHeader]}>تنظیمات </Text>
      </View>
      <View style={[styles.body]}></View>
      <View style={styles.footer}>
        <TouchableOpacity
          onPress={() => {
            setShowModalVersion(true);
          }}
        >
          <Text style={styles.txtVersion}>
            نسخه برنامه : {SettingData.versionApp}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default SettingScreen;

const styles = StyleSheet.create({
  body: {
    backgroundColor: "#454545",
    marginTop: 5,
    //height: windowHeight - 200,
    flex: 1,
    width: "100%",

    borderRadius: 5,
  },
  container: {
    backgroundColor: colors.primary,
    paddingVertical: hp(1.283),
    paddingHorizontal: wp(2.5463),
    height: "100%",
  },
  footer: {
    marginTop: hp(0.64),
    backgroundColor: "#454545",
    paddingVertical: hp(1.283),
    borderRadius: 4,
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(2.5463),
  },
  header: {
    backgroundColor: "#454545",
    paddingVertical: hp(1.94),
    paddingHorizontal: wp(3.85),
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 4,
  },
  txtHeader: {
    color: "#fff",
    fontWeight: "500",
    fontSize: wp(3.85),
    fontFamily: "Vazir",
  },

  txtVersion: { color: "#ccc", fontFamily: "Vazir" },
});
