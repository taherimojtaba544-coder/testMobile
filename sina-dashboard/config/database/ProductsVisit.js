import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("myDatabase.db");
//--------------------------Begin Product------------------------------------------
export const createTableProductsVisit = () => {
  console.log("create begin");
  db.transaction((tx) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS ProductsVisit (Id INTEGER  , " +
        " productCode TEXT NOT NULL,productName TEXT  NOT NUll, " +
        " ratio float NULL,taxOnValueAdded float NULL,remaining float NULL, " +
        " codeTabaghe INTEGER NUll,basePrice BIGINT  NULL," +
        " minPrice BIGINT NUll,maxPrice BIGINT  NULL," +
        " unitName TEXT NUll," +
        " unitValue TEXT NUll," +
        " enableProduct INTEGER NUll," +
        " imageUrl TEXT NUll," +
        " code_category TEXT NUll," +
        " customerCode Text NOT NULL," +
        " sharh Text NULL," +
        " checked BOOLEAN  DEFAULT true," +
        "PRIMARY KEY (productCode, customerCode));",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
        console.log("create done ProductsVisit");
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

export const getProductsVisit = (customerCode, callback) => {
  console.log("******=>", customerCode);

  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM ProductsVisit where customerCode=?;",
      [customerCode],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
          console.log(
            "---------------------------------------------------------------------------------------------"
          );
          console.log(result.rows.item(i));
          console.log(
            "---------------------------------------------------------------------------------------------"
          );
        }

        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items:", error);
      }
    );
  });
};
export const getProductsVisitJoinProduct = (
  customerCode,
  codeTabaghe,
  callback
) => {
  console.log(customerCode);
  console.log(codeTabaghe);
  console.log("teeeeeeeeeeest");
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT p2.*, " +
        "? as customerCode, " +
        "p1.sharh, " +
        "p1.checked " +
        "FROM products as p2 " +
        "LEFT JOIN ProductsVisit as p1 ON " +
        "   p1.customerCode = ? " +
        "   AND p1.productCode = p2.productCode " +
        "   AND p1.codeTabaghe = p2.codeTabaghe " +
        "WHERE (p2.codeTabaghe = ?)",
      [customerCode, customerCode, codeTabaghe],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }

        callback(items);
      },
      (error) => {
        console.log(
          "Error occurred while retrieving items getProductsVisitJoinProduct:",
          error
        );
      }
    );
  });
};

export const insertProductsVisit = (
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
  customerCode,
  sharh
) => {
  db.transaction((tx) => {
    tx.executeSql(
      "INSERT INTO ProductsVisit (Id,productCode,productName,ratio,taxOnValueAdded, " +
        " remaining,codeTabaghe,basePrice,minPrice,maxPrice,unitName" +
        " ,unitValue,enableProduct,imageUrl,code_category,customerCode,sharh) " +
        " VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?);",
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
        customerCode,
        sharh,
      ],
      (_, result) => {
        // console.log("result::::::", result);
      },
      (error) => {
        console.log(
          "خطا هنگام ثبت Error inserting the item insertProductsVisit:",
          error
        );
      }
    );
  });
};
export const deleteAllProductsVisit = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM ProductsVisit ;",
      [],
      () => {
        console.log("Delete Done ProductsVisit");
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
export const deleteProductVisit = (customerCode) => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM ProductsVisit where customerCode=? ;",
      [customerCode],
      () => {
        console.log("Delete Done ProductsVisit");
      },
      (error) => {
        console.log(
          "خطا هنگام حذف یک رکوردهاError occurred while deleting the item:",
          error
        );
      }
    );
  });
};
export const dropProductsVisit = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "drop table ProductsVisit",
      [],
      () => {
        console.log("Drop Done ProductsVisit");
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
