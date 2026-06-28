import * as SQLite from "expo-sqlite";
import { Alert } from "react-native";

const db = SQLite.openDatabase("myDatabase.db");
export const createTableVisitors = () => {
  db.transaction((tx) => {
    console.log("begin create Visitors");
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS Visitors  (Id INTEGER PRIMARY KEY autoincrement, " +
        " CodeVisitor TEXT NOT NULL, TilteVisitor TEXT NOT NULL,DBName TEXT NOT NULL,PassWord TEXT NOT NULL,NameFa TEXT NOT NULL" +
        ");",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
        console.log("Create Done Visitors");
      },
      (txtObj, error) => {
        console.log("Error occurred while creating the table:", error);
      }
    );
  });
};
export const insertTableVisitors = (
  CodeVisitor,
  TilteVisitor,
  DBName,
  PassWord,
  NameFa
) => {
  console.log("insert Visitors :CodeVisitor", CodeVisitor);
  console.log("insert Visitors :TilteVisitor", TilteVisitor);
  console.log("insert Visitors :NameFa", NameFa);
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO Visitors (CodeVisitor, TilteVisitor,DBName,PassWord,NameFa) VALUES (?,?,?,?,?);",
      [CodeVisitor, TilteVisitor, DBName, PassWord, NameFa],
      (_, result) => {
        //  console.log("result::::::", result);
      },
      (error) => {
        console.log("Error inserting the item insertTableVisitors:", error);
      }
    );
  });
};

export const dropTableVisitors = () => {
  console.log("Drop begin Visitors");
  db.transaction((tx) => {
    tx.executeSql(
      "drop table Visitors",
      [],
      () => {
        console.log("Drop Done Visitors");
      },
      (error) => {
        console.log("Error occurred while Droping the table:", error);
      }
    );
  });
};

export const deleteAllVisitor = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM  Visitors;",
      [],
      () => {
        console.log("Delete Done Visitors");
      },
      (error) => {
        console.log("Error occurred while deleting the item:", error);
      }
    );
  });
};
export const getTableVisitors = (callback) => {
  console.log("select  Visitors");
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM Visitors  ;",
      [],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        console.log("itemsssssssssssssssss Visitors", items);
        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items Visitors:", error);
      }
    );
  });
};
export const getVisitorAuth = (CodeVisitor, PassWord, callback) => {
  try {
    db.transaction((tx) => {
      tx.executeSql(
        "SELECT *,1 as val FROM Visitors where CodeVisitor=? and PassWord=? ;",
        [CodeVisitor, PassWord],
        (_, result) => {
          const items = [];
          for (let i = 0; i < result.rows.length; i++) {
            items.push(result.rows.item(i));
          }
          console.log("itemsssssssssssssssss Visitors", items);
          callback(items);
        },
        (error) => {
          console.log("Error occurred while retrieving items Visitors:", error);
        }
      );
    });
  } catch (error) {
    Alert.alert(error);
  }
};
