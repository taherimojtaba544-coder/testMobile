import * as Location from "expo-location";
import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("location_db.db");

class LocationHelper {
  static async requestLocationPermission() {
    let { status } = await Location.requestForegroundPermissionsAsync();
    return status === "granted";
  }
  static async createTable() {
    db.transaction((tx) => {
      tx.executeSql(
        "CREATE TABLE IF NOT EXISTS locations (id INTEGER PRIMARY KEY AUTOINCREMENT, latitude REAL, longitude REAL)",
        [],
        () => {},
        (_, error) => console.log("Error creating table: ", error)
      );
    });
  }

  static async getCurrentLocation() {
    try {
      const { coords } = await Location.getCurrentPositionAsync({});
      return coords;
    } catch (error) {
      console.log("Error getting location: ", error);
      return null;
    }
  }

  static async saveLocationToDatabase(latitude, longitude) {
    db.transaction((tx) => {
      tx.executeSql(
        "INSERT INTO locations (latitude, longitude) VALUES (?, ?)",
        [latitude, longitude],
        () => {},
        (_, error) => console.log("Error inserting location: ", error)
      );
    });
  }

  static async fetchLocationsFromDatabase() {
    return new Promise((resolve, reject) => {
      db.transaction((tx) => {
        tx.executeSql(
          "SELECT * FROM locations",
          [],
          (_, { rows }) => {
            resolve(rows._array);
          },
          (_, error) => {
            console.log("Error fetching locations: ", error);
            reject(error);
          }
        );
      });
    });
  }

  static async startLocationTracking(interval) {
    const id = setInterval(async () => {
      const hasPermission = await LocationHelper.requestLocationPermission();

      if (hasPermission) {
        const { latitude, longitude } =
          await LocationHelper.getCurrentLocation();
        LocationHelper.saveLocationToDatabase(latitude, longitude);
      }
    }, interval);

    return id;
  }
}

export default LocationHelper;
