import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("myDatabase.db");
export const createTableNahveTasvie = () => {
  console.log("create begin NahveTasvie");
  db.transaction((tx) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS NahveTasvie (CodeNahveT INTEGER PRIMARY KEY , " +
        " NameNahveT TEXT  NULL " +
        ");",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
        console.log("create done NahveTasvie");
      },
      (txtObj, error) => {
        console.log(
          "خطا در هنگام ایجاد جدول Error occurred while creating the table NahveTasvie:",
          error
        );
      }
    );
  });
};

export const getAllNahveTasvie = (callback) => {
  console.log("getAll NahveTasvie");

  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM NahveTasvie ",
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
          "خطا در سلکت همه رکوردهاError occurred while retrieving items NahveTasvie:",
          error
        );
      }
    );
  });
};

export const insertNahveTasvie = (CodeNahveT, NameNahveT) => {
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO NahveTasvie (CodeNahveT,NameNahveT) VALUES (?,?);",
      [CodeNahveT, NameNahveT],
      (_, result) => {
        // console.log("result::::::", result);
      },
      (error) => {
        console.log(
          "خطا هنگام ثبت Error inserting the item NahveTasvie:",
          error
        );
      }
    );
  });
};
export const deleteAllNahveTasvie = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM NahveTasvie ;",
      [],
      () => {
        console.log("Delete Done NahveTasvie");
      },
      (error) => {
        console.log(
          "خطا هنگام حذف همه رکوردهاError occurred while deleting the item NahveTasvie:",
          error
        );
      }
    );
  });
};
export const dropNahveTasvie = () => {
  console.log("begin drop NahveTasvie");
  db.transaction((tx) => {
    tx.executeSql(
      "drop table NahveTasvie",
      [],
      () => {
        console.log("Drop Done NahveTasvie");
      },
      (error) => {
        console.log(
          "خطا هنگام دراپ کردن Error occurred while Droping the table NahveTasvie:",
          error
        );
      }
    );
  });
};
