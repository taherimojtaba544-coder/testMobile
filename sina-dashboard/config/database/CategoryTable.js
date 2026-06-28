import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("myDatabase.db");
export const createTableCategory = () => {
  console.log("create begin");
  db.transaction((tx) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS Category (Code_category INTEGER PRIMARY KEY , " +
        " Name_category TEXT  NULL " +
        ");",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
        console.log("create done");
      },
      (txtObj, error) => {
        console.log(
          "خطا در هنگام ایجاد جدول Error occurred while creating the table:",
          error
        );
      }
    );
  });
};

export const getAllCategory = (callback) => {
  console.log("getAllCategory");

  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM Category ",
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
          "خطا در سلکت همه رکوردهاError occurred while retrieving items:",
          error
        );
      }
    );
  });
};

export const insertCategory = (code_category, name_category) => {
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO Category (Code_category,Name_category) VALUES (?,?);",
      [code_category, name_category],
      (_, result) => {
        //  console.log("result::::::", result);
      },
      (error) => {
        console.log(
          "خطا هنگام ثبت Error inserting the item insertCategory:",
          error
        );
      }
    );
  });
};
export const deleteAllCategory = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM Category ;",
      [],
      () => {
        console.log("Delete Done");
      },
      (error) => {
        console.log(
          "خطا هنگام حذف همه رکوردهاError occurred while deleting the item:",
          error
        );
      }
    );
  });
};
export const dropCategory = () => {
  console.log("begin drop");
  db.transaction((tx) => {
    tx.executeSql(
      "drop table Category",
      [],
      () => {
        console.log("Drop Done");
      },
      (error) => {
        console.log(
          "خطا هنگام دراپ کردن Error occurred while Droping the table:",
          error
        );
      }
    );
  });
};
