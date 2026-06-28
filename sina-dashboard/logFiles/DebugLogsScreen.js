import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, Button, StyleSheet } from "react-native";
import { readLogs, clearLogs } from "./logService";

export default function DebugLogsScreen() {
  const [logs, setLogs] = useState("");

  const loadLogs = async () => {
    const content = await readLogs();
    setLogs(content);
  };

  const handleClearLogs = async () => {
    await clearLogs();
    setLogs("");
  };

  useEffect(() => {
    loadLogs();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.buttons}>
        <Button title="بارگذاری مجدد لاگ‌ها" onPress={loadLogs} />
        <Button title="پاک کردن لاگ‌ها" onPress={handleClearLogs} color="red" />
      </View>
      <ScrollView style={styles.scroll}>
        <Text style={styles.logText}>{logs}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: "#fff" },
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  scroll: { flex: 1, backgroundColor: "#f0f0f0", padding: 10, borderRadius: 8 },
  logText: { fontFamily: "monospace", fontSize: 12, color: "#333" },
});
