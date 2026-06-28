import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("myDatabase.db");
//--------------------------Begin Stores------------------------------------------
export const createTableStore = () => {
  console.log("create begin");
  db.transaction((tx) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS Stores (code_store INTEGER PRIMARY KEY , " +
        " name_store TEXT NOT NULL" +
        ");",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
        console.log("create done");
      },
      (txtObj, error) => {
        console.log("Error on Create Table Stores", error);
      }
    );
  });
};

export const getStoresList = (callback) => {
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM Stores ;",
      [],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        callback(items);
      },
      (error) => {
        console.log("error on get Stores", error);
      }
    );
  });
};

export const insertStores = (code_store, name_store) => {
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO Stores (code_store,name_store) VALUES (?,?);",
      [code_store, name_store],
      (_, result) => {
        //   console.log("result::::::", result);
      },
      (error) => {
        console.log(
          "خطا هنگام ثبت Error inserting the item insert Stores",
          error
        );
      }
    );
  });
};
export const deleteAllStores = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM Stores ;",
      [],
      () => {
        console.log("Delete Done");
      },
      (error) => {
        console.log("error on Delete All Stores", error);
      }
    );
  });
};
export const dropStores = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "drop table Stores",
      [],
      () => {
        console.log("Drop Done Stores");
      },
      (error) => {
        console.log("error ON Drop Stores", error);
      }
    );
  });
};
//--------------------------End  Stores------------------------------------------
