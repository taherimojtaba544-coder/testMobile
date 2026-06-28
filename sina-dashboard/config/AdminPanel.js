import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  I18nManager,
} from "react-native";
import React, { useEffect, useState } from "react";
import colors from "./colors";
import {
  createTableServerIP,
  deleteServerIp,
  dropTableServerIp,
  getTableServerIp,
  insertTableServerIp,
} from "./database/ServerIp";
import { Button } from "react-native";
import { Alert } from "react-native";
import AnimatedLottieView from "lottie-react-native";
import { useurlContext } from "./context/UrlContext";
import { getServerUrl } from "./Urls";

const AdminPanel = () => {
  I18nManager.forceRTL(false);
  I18nManager.allowRTL(false);
  const { urlServer, setUrlServer, setUrlProductImage } = useurlContext();

  const [isAdmin, setIsAdmin] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [username, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [serverIp, setServerIp] = useState({
    s1: "",
    s2: "",
    s3: "",
    s4: "",
  });
  const SaveIp = () => {
    console.log("save");
    deleteServerIp();
    insertTableServerIp(serverIp.s1, serverIp.s2, serverIp.s3, serverIp.s4);
    setIsSaved(true);

    const serverUrl = getServerUrl();
    console.log("admin ip :", serverUrl);
    setUrlServer(serverUrl);
  };
  useEffect(() => {
    console.log("use effect run in adminIp");
    getTableServerIp((item) => {
      if (item.length > 0) {
        const obj = {
          s1: item[0].S1,
          s2: item[0].S2,
          s3: item[0].S3,
          s4: item[0].S4,
        };

        console.log("--->>", item);
        setServerIp(obj);
      }
    });
  }, []);
  const handleChangeS1 = (inputText) => {
    setServerIp((prevServerIp) => ({
      ...prevServerIp,
      s1: inputText,
    }));
  };
  const handleChangeS2 = (inputText) => {
    setServerIp((prevServerIp) => ({
      ...prevServerIp,
      s2: inputText,
    }));
  };
  const handleChangeS3 = (inputText) => {
    setServerIp((prevServerIp) => ({
      ...prevServerIp,
      s3: inputText,
    }));
  };
  const handleChangeS4 = (inputText) => {
    setServerIp((prevServerIp) => ({
      ...prevServerIp,
      s4: inputText,
    }));
  };
  const handleChangeUsername = (inputText) => {
    setUserName(inputText);
  };
  const handleChangePassword = (inputText) => {
    setPassword(inputText);
  };
  const login = () => {
    console.log("ssssssss");
    if (username == "7047" && password == "7047") {
      setIsAdmin(true);
      console.log("true");
    } else {
      setIsAdmin(false);
      console.log("false");
      Alert.alert("رمز یا نام کاربری اشتباه است");
    }
  };

  return (
    <View style={styles.container}>
      {/* <Button
        title="get ip"
        onPress={() => {
          getServerUrl((item) => {
            console.log(item);
          });
        }}
      /> */}
      {/* <Button title="create Server Ip" onPress={() => createTableServerIP()} /> */}
      {/* <Button title="Drop Server Ip" onPress={() => dropTableServerIp()} /> */}
      {isSaved && (
        <View style={{ justifyContent: "center", alignItems: "center" }}>
          <AnimatedLottieView
            source={require("../assets/Jsons/completed1.json")}
            autoPlay
            loop={false} // اجرای انیمیشن بدون حالت لوپ
            style={{ width: 256, height: 256 }}
            speed={2}
          />
          <Text style={styles.textInfo}> تنظیمات ذخیره شد</Text>
        </View>
      )}

      {isAdmin && !isSaved ? (
        <View>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text style={styles.txt}>Server:</Text>
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={serverIp.s1}
              onChangeText={handleChangeS1}
            />
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={serverIp.s2}
              onChangeText={handleChangeS2}
            />
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={serverIp.s3}
              onChangeText={handleChangeS3}
            />
            <TextInput
              style={styles.input}
              keyboardType="numeric"
              value={serverIp.s4}
              onChangeText={handleChangeS4}
            />
          </View>

          <TouchableOpacity
            style={styles.btn}
            onPress={() => {
              SaveIp();
            }}
          >
            <Text style={styles.txtBtn}>Save</Text>
          </TouchableOpacity>
        </View>
      ) : (
        !isSaved && (
          <View>
            <TextInput
              style={styles.inputUser}
              placeholder="UserName"
              value={username}
              onChangeText={handleChangeUsername}
              keyboardType="numeric"
            />
            <TextInput
              style={styles.inputUser}
              placeholder="PassWord"
              secureTextEntry={true}
              value={password}
              onChangeText={handleChangePassword}
              keyboardType="numeric"
            />
            <TouchableOpacity
              style={styles.btnLogin}
              onPress={() => {
                login();
              }}
            >
              <Text style={styles.txtBtn}>Login</Text>
            </TouchableOpacity>
          </View>
        )
      )}
    </View>
  );
};

export default AdminPanel;

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
    backgroundColor: colors.primary,
  },
  inputUser: {
    backgroundColor: "#fff",
    padding: 5,
    marginTop: 10,
    width: 250,
  },
  btnLogin: {
    backgroundColor: colors.btn1,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    width: 250,
    marginTop: 30,

    borderRadius: 10,
  },
  btn: {
    backgroundColor: colors.btn1,
    alignItems: "center",
    justifyContent: "center",
    padding: 10,
    width: 192,
    marginTop: 30,
    marginLeft: 65,
    borderRadius: 10,
  },
  inputView: {
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
  },
  input: {
    width: 48,
    height: 48,
    backgroundColor: "#FFF",
    borderRadius: 5,
    fontSize: 18,
    fontFamily: "Yekan",
    textAlign: "center",
    padding: 5,
    marginRight: 5,
    borderRadius: 10,
  },
  txt: {
    color: "#fff",
    fontSize: 18,
    marginRight: 5,
  },
  txtBtn: {
    color: "#fff",
    fontSize: 18,
  },
  textInfo: {
    color: "#ccc",
    fontFamily: "Vazir",
    padding: 10,
    marginTop: -64,
  },
});
