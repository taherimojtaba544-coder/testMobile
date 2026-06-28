import * as SQLite from "expo-sqlite";
const db = SQLite.openDatabase("myDatabase.db");
export const createTableServerIP = () => {
  console.log(
    "begin create ServerIp^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^"
  );
  db.transaction((tx) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS ServerIp  (Id INTEGER PRIMARY KEY autoincrement, " +
        " S1 TEXT NOT NULL, S2 TEXT NOT NULL,S3 TEXT NOT NULL,S4 TEXT NOT NULL" +
        ");",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
        console.log("Create Done ServerIp");
      },
      (txtObj, error) => {
        console.log("Error occurred while creating the table:", error);
      }
    );
  });
};
export const insertTableServerIp = (S1, S2, S3, S4) => {
  console.log("insert", S1, S2, S3, S4);
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO ServerIp (S1,S2,S3,S4) VALUES (?,?,?,?);",
      [S1, S2, S3, S4],
      (_, result) => {
        //  console.log("result::::::", result);
      },
      (error) => {
        console.log("Error inserting the item insertTableServerIp:", error);
      }
    );
  });
};
export const updateTableServerIp = (S1, S2, S3, S4) => {
  db.transaction((tx) => {
    tx.executeSql(
      "update ServerIp set S1=?,S2=?,S3=?,S4=?",
      [S1, S2, S3, S4],
      (_, result) => {
        // console.log("result::::::", result);
      },
      (error) => {
        console.log("Error inserting the item updateTableServerIp:", error);
      }
    );
  });
};
export const getTableServerIp = (callback) => {
  console.log("select  ServerIp-----------------------");
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM ServerIp  ;",
      [],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        console.log("itemsssssssssssssssss ServerIp", items);
        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items ServerIp:", error);
      }
    );
  });
};
export const deleteServerIp = () => {
  console.log("Delete start ServerIp");
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM  ServerIp;",
      [],
      () => {
        console.log("Delete Done ServerIp");
      },
      (error) => {
        console.log("Error occurred while deleting the item:", error);
      }
    );
  });
};
export const dropTableServerIp = () => {
  console.log("Drop begin ServerIp");
  db.transaction((tx) => {
    console.log("drop2");
    tx.executeSql(
      "drop table ServerIp",
      [],
      () => {
        console.log("Drop Done ServerIp");
      },
      (error) => {
        console.log("Error occurred while Droping the table:", error);
      }
    );
  });
};
