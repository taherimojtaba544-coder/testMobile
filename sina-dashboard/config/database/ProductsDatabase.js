import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("myDatabase.db");
//--------------------------Begin Product------------------------------------------
export const createTableProduct = () => {
  console.log("create begin");
  db.transaction((tx) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS Products (Id INTEGER PRIMARY KEY , " +
        " productCode TEXT NOT NULL,productName TEXT  NOT NUll, " +
        " ratio float NULL,taxOnValueAdded float NULL,remaining float NULL, " +
        " codeTabaghe INTEGER NUll,basePrice BIGINT  NULL," +
        " minPrice BIGINT NUll,maxPrice BIGINT  NULL," +
        " unitName TEXT NUll," +
        " unitValue TEXT NUll," +
        " enableProduct INTEGER NUll," +
        " imageUrl TEXT NUll," +
        " code_category TEXT NUll" +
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

export const getProducts = (codeTabaghe, callback) => {
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM Products where codeTabaghe=?;",
      [codeTabaghe],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        callback(items);
      },
      (error) => {
        console.log(
          "خطا در هنگام تابع سلکت بر اساس کد طبقهError occurred while retrieving items:",
          error
        );
      }
    );
  });
};
export const getAllProducts = () => {
  console.log("getAllProducts");

  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM Products ;",
      [],

      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        console.log("itemsssssssssssssssss", items);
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
export const insertProduct = (
  id,
  productCode,
  productName,
  ratio,
  taxOnValueAdded,
  remaining,
  codeTabaghe,
  basePrice,
  minPrice,
  maxPrice,
  unitName,
  unitValue,
  enableProduct,
  imageUrl,
  code_category
) => {
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO Products (Id,productCode,productName,ratio,taxOnValueAdded, " +
        " remaining,codeTabaghe,basePrice,minPrice,maxPrice,unitName" +
        " ,unitValue,enableProduct,imageUrl,code_category) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?);",
      [
        id,
        productCode,
        productName,
        ratio,
        taxOnValueAdded,
        remaining,
        codeTabaghe,
        basePrice,
        minPrice,
        maxPrice,
        unitName,
        unitValue,
        enableProduct,
        imageUrl,
        code_category,
      ],
      (_, result) => {
        //   console.log("result::::::", result);
      },
      (error) => {
        console.log(
          "خطا هنگام ثبت Error inserting the item insertProduct:",
          error
        );
      }
    );
  });
};
export const deleteAllProduct = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM Products ;",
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
export const dropProducts = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "drop table Products",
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
//--------------------------End  Products------------------------------------------
