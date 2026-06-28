import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import React, { useEffect, useState } from "react";
import { useurlContext } from "../config/context/UrlContext";
import { useUserContext } from "../config/context/UserContext";
import axios from "axios";
// import { startActivityAsync, ActivityAction } from "expo-intent-launcher";
import { shareAsync } from "expo-sharing";
import * as FileSystem from "expo-file-system";
import { Button } from "react-native";
import SettingData from "./SettingData";
import { Ionicons } from "@expo/vector-icons";
const VersionModal = (props) => {
  let localVersion = SettingData.versionApp;
  const { urlServer } = useurlContext();
  const { user } = useUserContext();
  const [data, setData] = useState([]);
  const [required, setRequired] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloading, setDownloading] = useState(false);
  closeModal = (bool) => {
    props.changeModalVisible(bool);
  };
  const getTitleVersion = async () => {
    console.log(urlServer + `setting/getTitleVersion?dbName=${user.dbName}`);

    await axios
      .get(urlServer + `setting/getTitleVersion?dbName=${user.dbName}`)
      .then((reponse) => {
        console.log("title version: ", reponse.data);
        setData(reponse.data);
        // console.log("=====>>>", reponse.data[0].FileAdress);

        if (reponse && reponse.data[0]) setRequired(reponse.data[0].required);
      });
  };
  async function download() {
    //setLoading(true);
    setDownloading(true);
    console.log("download start 1");
    const filename = data[0].fileName;
    console.log("filllllllllllleeeeeaddddddddddresssssssss");
    let downloadUrl = null;
    if (data && data[0] && data[0].fileAdress) {
      downloadUrl = data[0].fileAdress;
    }
    const downloadPath = `${FileSystem.documentDirectory}${filename}`;

    const fileExists = await FileSystem.getInfoAsync(downloadPath, {
      size: true,
    });
    if (fileExists.exists) {
      // Delete existing file before downloading
      await FileSystem.deleteAsync(downloadPath);
    }

    //const filename = "1_optl.jpg";
    const result = await FileSystem.createDownloadResumable(
      downloadUrl,
      FileSystem.documentDirectory + filename,
      {},
      (progress) => {
        const percentage =
          (progress.totalBytesWritten / progress.totalBytesExpectedToWrite) *
          100;
        setDownloadProgress(percentage);
      }
    );
    const { uri } = await result.downloadAsync();
    console.log("Finished downloading to", uri);
    console.log(result);
    if (result) {
      console.log("444444444444");
      //  setLoading(false);
      setDownloading(false);
    }
    // Save the downloaded file
    saveFile(uri, filename, "application/vnd.android.package-archive");
  }
  async function saveFile(uri, filename, mimetype) {
    console.log(uri);

    if (Platform.OS === "android") {
      const permissions =
        await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync();

      if (permissions.granted) {
        const base64 = await FileSystem.readAsStringAsync(uri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        await FileSystem.StorageAccessFramework.createFileAsync(
          permissions.directoryUri,
          filename,
          mimetype
        )
          .then(async (uri) => {
            await FileSystem.writeAsStringAsync(uri, base64, {
              encoding: FileSystem.EncodingType.Base64,
              append: true,
            }).then(() => {
              console.log("saved");
              //  installAPK(uri);
            });
          })
          .catch((e) => console.log(e));
      } else {
        shareAsync(uri);
      }
    } else {
      shareAsync(uri);
    }
  }
  async function installAPK(uri) {
    console.log(uri);
    try {
      await startActivityAsync("android.intent.action.VIEW", {
        data: uri,
        flags: 1, // Intent.FLAG_ACTIVITY_NEW_TASK
        type: "application/vnd.android.package-archive",
      })
        .then((res) => {
          console.log("res: ", res);
        })
        .catch((err) => {
          console.log(err);
        });
      console.log("Image launched successfully");
    } catch (error) {
      console.error("Failed to launch image file", error);
    }
  }
  useEffect(() => {
    getTitleVersion();
    // getVersionOfApp();
  }, []);
  const renderItem = ({ item }) => {
    return (
      <View style={styles.dataItem}>
        <Text style={styles.txtItem}>{item.title}</Text>
      </View>
    );
  };
  return (
    <View style={styles.modal}>
      <View style={styles.container}>
        <View style={styles.viewHead}>
          <Text style={styles.txt}>برنامه را بروز کنید</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.txt1}>تغییرات این نسخه :</Text>
          <FlatList
            data={data}
            renderItem={renderItem}
            keyExtractor={(item) => item.id}
            style={styles.flatList}
          />
        </View>
        <View style={styles.footer}>
          {data[0] && data[0].version === localVersion ? (
            <TouchableOpacity
              onPress={() => {
                closeModal(false);
              }}
              style={{
                backgroundColor: "#686D76",
                borderRadius: 15,
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row-reverse",
              }}
            >
              <Text style={styles.txtUpdatedText}>برنامه شما بروز است</Text>

              <Ionicons
                name="arrow-back-circle-outline"
                size={24}
                color="#FFA62F"
              />
            </TouchableOpacity>
          ) : (
            <>
              <View style={{ padding: 5, flex: 1 }}>
                <TouchableOpacity style={styles.btnUpdate} onPress={download}>
                  <Text style={styles.txtItem}>بروزرسانی</Text>
                </TouchableOpacity>
              </View>
              {!required ? (
                <View style={{ padding: 5, flex: 1 }}>
                  <TouchableOpacity
                    style={styles.btnCancel}
                    onPress={() => {
                      closeModal(false);
                    }}
                  >
                    <Text style={styles.txtItem}>انصراف</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </>
          )}
        </View>
        {downloading ? (
          <View style={{ flexDirection: "row-reverse" }}>
            <Text style={{ color: "#fff" }}>
              {downloadProgress.toFixed(2)}%
            </Text>

            {/* <Text style={{ color: "#fff" }}>
            {downloading ? "در حال دانلود ..." : null}
          </Text> */}
          </View>
        ) : null}
      </View>
    </View>
  );
};

export default VersionModal;

const styles = StyleSheet.create({
  btnUpdate: {
    backgroundColor: "#2A629A",
    borderRadius: 15,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  btnCancel: {
    backgroundColor: "#D10363",
    borderRadius: 15,
    padding: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "50%",
    height: "50%",
    backgroundColor: "#1A2130",
    borderRadius: 15,
    padding: 10,
  },
  dataItem: {
    padding: 5,
  },
  flatList: {
    padding: 10,
  },
  footer: { flexDirection: "row-reverse" },
  modal: {
    //backgroundColor: "rgba(238, 226, 222,0.6)",
    backgroundColor: "rgba(79,112,156,0.9)",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "100%",
  },
  txt: {
    color: "#FDFFE2",
    fontFamily: "Vazir",
    fontSize: 14,
  },
  txt1: {
    color: "#FFBF78",
    fontFamily: "Vazir",
    fontSize: 12,
  },
  txtItem: {
    color: "#F9F9E0",
    fontFamily: "Vazir",
    fontSize: 12,
  },
  txtUpdatedText: {
    color: "#FFA62F",
    fontFamily: "Vazir",
    fontSize: 16,
    marginLeft: 20,
  },
  viewHead: {
    padding: 10,
    marginBottom: 15,
    alignItems: "center",
    borderBottomColor: "#ccc",
    borderBottomWidth: 0.5,
  },
});
