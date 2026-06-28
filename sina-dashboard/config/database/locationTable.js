import * as SQLite from "expo-sqlite";
const db = SQLite.openDatabase("myDatabase.db");
export const createTableLocation = () => {
  db.transaction((tx) => {
    tx.executeSql(
      `
        CREATE TABLE IF NOT EXISTS locations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          timestamp TEXT NOT NULL,
          latitude REAL NOT NULL,
          longitude REAL NOT NULL,
          speed TEXT NOT NULL
        );
        `,
      [],
      () => {
        console.log("Table 'locations' created successfully");
      },
      (_, error) => {
        console.log("Error while creating table:", error);
      }
    );
  });
};
export const dropTableLocation = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DROP TABLE IF EXISTS locations",
      [],
      () => {
        console.log("Table 'locations' dropped successfully");
      },
      (_, error) => {
        console.log("Error while dropping table:", error);
      }
    );
  });
};
export const getDataLocation = (callback) => {
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM locations",
      [],
      (_, resultSet) => {
        const { rows } = resultSet;
        const rowsArray = [];
        for (let i = 0; i < rows.length; i++) {
          rowsArray.push(rows.item(i));
        }
        callback(rowsArray);
      },
      (_, error) => {
        console.log("Error while executing SQL query:", error);
      }
    );
  });
};
export const insertTableLocation = (timestamp, lat, long, speed) => {
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO locations (timestamp, latitude, longitude,speed) VALUES (?, ?, ?,?)",
      [timestamp, lat, long, speed],
      (_, results) => {
        if (results.rowsAffected > 0) {
          console.log("Data inserted successfully");
        } else {
          console.log("Failed to insert data");
        }
      },
      (_, error) => {
        console.log("Error while executing SQL queryش:", error);
      }
    );
  });
};
