import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("myDatabase.db");
export const createTableCastomerGroup = () => {
  db.transaction((tx) => {
    console.log("begin create");
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS CustomerGroup  (Id INTEGER PRIMARY KEY autoincrement, " +
        " CodeTabaghe TEXT NOT NULL, NameTabaghe TEXT NOT NULL " +
        ");",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
        console.log("Create Done");
      },
      (txtObj, error) => {
        console.log("Error occurred while creating the table:", error);
      }
    );
  });
};

export const dropCustomerGroup = () => {
  console.log("Drop begin CustomerGroup");
  db.transaction((tx) => {
    tx.executeSql(
      "drop table CustomerGroup",
      [],
      () => {
        console.log("Drop Done CustomerGroup");
      },
      (error) => {
        console.log("Error occurred while Droping the table:", error);
      }
    );
  });
};
export const getCustomerGroup = (callback) => {
  console.log("select customer Gruop");
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM CustomerGroup ;",
      [],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }

        callback(items);
      },
      (error) => {
        console.log(
          "Error occurred while retrieving items CustomerGroup:",
          error
        );
      }
    );
  });
};
export const insertCustomerGroup = (CodeTabaghe, NameTabaghe) => {
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO CustomerGroup (CodeTabaghe,NameTabaghe) VALUES (?,?);",
      [CodeTabaghe, NameTabaghe],
      (_, result) => {
        // console.log("result::::::", result);
      },
      (error) => {
        console.log("Error inserting the item insertCustomerGroup:", error);
      }
    );
  });
};
