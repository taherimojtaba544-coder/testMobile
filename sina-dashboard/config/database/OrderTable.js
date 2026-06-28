import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("myDatabase.db");
export const createTableOrder = () => {
  console.log("Create Done");
  db.transaction((tx) => {
    console.log("begin create");
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS Orders  (Id INTEGER PRIMARY KEY autoincrement, " +
        " productCode TEXT NOT NULL, productName TEXT NOT NULL, " +
        " ratio float NULL, taxOnValueAdded float NULL, " +
        " basePrice BIGINT NULL, " +
        " minPrice BIGINT NULL, maxPrice BIGINT NULL, " +
        " unitName TEXT NULL, " +
        " unitValue TEXT NULL, " +
        " Quantity float NULL, " +
        " Meghdar float NULL, " +
        " Price BIGINT NULL, " +
        " Discount BIGINT NULL, " +
        " PriceKhales BIGINT NULL, " +
        " avarez BIGINT NULL, " +
        " priceTotal BIGINT NULL, " +
        " CodeTafzil Text NULL, " +
        " TitleTafzil BIGINT NULL, " +
        " DateInsert BIGINT NULL, " +
        " Shomare INTEGER NOT NULL," +
        " CodeTabaghe INTEGER  NULL," +
        " NameTabaghe TEXT  NULL," +
        " latOrder TEXT  NULL," +
        " lonOrder TEXT  NULL," +
        " Sharh TEXT  NULL," +
        " Codekarbar INTEGER  NULL," +
        " ShomareInServer INTEGER  NULL," +
        " OrderingName TEXT  NULL" +
        ");",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
      },
      (txtObj, error) => {
        console.log("Error occurred while creating the table:", error);
      }
    );
  });
};
export const insertOrder = (
  productCode,
  productName,
  ratio,
  taxOnValueAdded,
  basePrice,
  minPrice,
  maxPrice,
  unitName,
  unitValue,
  Quantity,
  Meghdar,
  Price,
  Discount,
  PriceKhales,
  avarez,
  priceTotal,
  CodeTafzil,
  TitleTafzil,
  Shomare,
  dateInsert,
  CodeTabaghe,
  NameTabaghe,
  latOrder,
  lonOrder,
  Sharh,
  Codekarbar,
  OrderingName,
  codeNahveT,
  nameNahveT,
  userPrice
) => {
  console.log("code moshatari:", CodeTafzil);
  console.log("User Price ===>>>>:", userPrice);
  db.transaction((tx) => {
    tx.executeSql(
      " INSERT INTO Orders (productCode,productName,ratio,taxOnValueAdded,basePrice, " +
        " minPrice,maxPrice,unitName,unitValue,Quantity,Meghdar, " +
        " Price,Discount,PriceKhales,avarez,priceTotal, " +
        " CodeTafzil,TitleTafzil,Shomare,DateInsert,CodeTabaghe,NameTabaghe," +
        " latOrder,lonOrder,Sharh,Codekarbar,OrderingName ,codeNahveT,nameNahveT,userPrice)  " +
        " VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?);",

      [
        productCode,
        productName,
        ratio,
        taxOnValueAdded,
        basePrice,
        minPrice,
        maxPrice,
        unitName,
        unitValue,
        Quantity,
        Meghdar,
        Price,
        Discount,
        PriceKhales,
        avarez,
        priceTotal,
        CodeTafzil,
        TitleTafzil,
        Shomare,
        dateInsert,
        CodeTabaghe,
        NameTabaghe,
        latOrder,
        lonOrder,
        Sharh,
        Codekarbar,
        OrderingName,
        codeNahveT,
        nameNahveT,
        userPrice,
      ],
      (_, result) => {
        // console.log("result::::::", result);
        UpdateOrder(Sharh, OrderingName, Shomare);
      },
      (error) => {
        console.log("Error inserting the item insertOrder:", error);
      }
    );
  });
};

export const getCurrentOrder = (shomare, callback) => {
  console.log("getCurrentOrdergetCurrentOrdergetCurrentOrder ", shomare);
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM Orders where Shomare=? ;",
      [shomare],
      (_, result) => {
        const items = [];
        console.log("resultresultresult==============>>>>>>>>>Order:", result);
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items:", error);
      }
    );
  });
};

export const getAllOrderDet = (callback) => {
  console.log("getAllOrderDet1111 ");
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM Orders  ;",
      [],
      (_, result) => {
        const items = [];
        console.log("result:========>", result);
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        console.log("itemsssssssssssssssss--------------------", items);
        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items:", error);
      }
    );
  });
};
export const getOrders = (callback) => {
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT  Shomare,DateInsert,CodeTafzil,TitleTafzil,sum(priceTotal) as priceTotal,CodeTabaghe,NameTabaghe,ShomareInServer,OrderingName " +
        " ,latOrder,lonOrder,Sharh,CodeKarbar, codeNahveT,nameNahveT FROM Orders " +
        "group by Shomare,DateInsert,CodeTafzil,TitleTafzil,CodeTabaghe,NameTabaghe,ShomareInServer,OrderingName,latOrder,lonOrder,Sharh,CodeKarbar,codeNahveT,nameNahveT" +
        " order by Shomare desc ;",
      [],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }

        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items:", error);
      }
    );
  });
};
export const getMaxShomareOrder = (callback) => {
  console.log("select max");
  console.log("select max");
  console.log("select max");
  console.log("select max");
  console.log("select max");
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT COALESCE(max(shomare), 0) + 1 as mx FROM Orders ;",
      [],
      (_, result) => {
        const maxShomare = result.rows.item(0).mx;
        console.log("maxShomare", maxShomare);
        callback(maxShomare);
      },
      (error) => {
        console.log("Error occurred while retrieving items:", error);
      }
    );
  });
};
export const dropOrder = () => {
  console.log("Drop begin۱");
  db.transaction((tx) => {
    tx.executeSql(
      "drop table Orders",
      [],
      () => {
        console.log("Drop Done");
      },
      (error) => {
        console.log("Error occurred while Droping the table:", error);
      }
    );
  });
};
export const deleteAllOrder = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM Orders ;",
      [],
      () => {
        console.log("Delete Done");
      },
      (error) => {
        console.log("Error occurred while deleting the item:", error);
      }
    );
  });
};
export const deleteOrderHeader = (shomare, onSuccess, onError) => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM Orders where shomare=? ;",
      [shomare],
      () => {
        console.log("Delete Header Done");
        if (typeof onSuccess === "function") {
          onSuccess();
        }
      },
      (error) => {
        console.log("Error occurred while deleting the item:", error);
        if (typeof onError === "function") {
          onError(error);
        }
      }
    );
  });
};
export const deleteOrderById = (Id, onSuccess, onError) => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM Orders where Id=? ;",
      [Id],
      () => {
        console.log("Delete item Done");
        if (typeof onSuccess === "function") {
          onSuccess();
        }
      },
      (error) => {
        console.log("Error occurred while deleting the item:", error);
        if (typeof onError === "function") {
          onError(error);
        }
      }
    );
  });
};
export const UpdateOrderToShomareServer = (ServerShomare, Shomare) => {
  console.log("Update ", Shomare, "==>>", ServerShomare);
  db.transaction((tx) => {
    tx.executeSql(
      "update Orders set ShomareInServer=? where Shomare=?",
      [ServerShomare, Shomare],
      (_, result) => {
        // console.log("result::::::", result);
      },
      (error) => {
        console.log("Error occurred while Update the item:", error);
      }
    );
  });
};
export const UpdateOrder = (
  newSharh,
  newOrderingName,
  codeNahveT,
  nameNahveT,
  Shomare
) => {
  console.log("updateeeeeeeeeee ordeer", newSharh);

  db.transaction((tx) => {
    tx.executeSql(
      "update Orders set Sharh=?,OrderingName=?,codeNahveT=?,nameNahveT=? " +
        "  where Shomare=?",
      [newSharh, newOrderingName, codeNahveT, nameNahveT, Shomare],
      (_, result) => {
        //  console.log("result::::::", result);
      },
      (error) => {
        console.log("Error occurred while Update the item:", error);
      }
    );
  });
};
export const UpdateOrderOrderingName = (newOrderingName, Shomare) => {
  console.log("updateeeeeeeeeee ordeer", newOrderingName);

  db.transaction((tx) => {
    tx.executeSql(
      "update Orders set OrderingName=? " + "  where Shomare=?",
      [newOrderingName, Shomare],
      (_, result) => {
        // console.log("result::::::", result);
      },
      (error) => {
        console.log("Error occurred while Update the item:", error);
      }
    );
  });
};
export const UpdateOrderSharh = (newSharh, Shomare) => {
  console.log("updateeeeeeeeeee ordeer", newSharh);

  db.transaction((tx) => {
    tx.executeSql(
      "update Orders set Sharh=? " + "  where Shomare=?",
      [newSharh, Shomare],
      (_, result) => {
        //  console.log("result::::::", result);
      },
      (error) => {
        console.log("Error occurred while Update the item:", error);
      }
    );
  });
};
export const UpdateOrderById = (item) => {
  console.log("updateeeeeeeeeee ordeer", item);

  db.transaction((tx) => {
    tx.executeSql(
      "update Orders set Quantity=?,Meghdar=?,Price=?,PriceKhales=?, " +
        " avarez=?,priceTotal=?,userPrice=? where Id=?",
      [
        item.Quantity,
        item.Meghdar,
        item.Price,
        item.PriceKhales,
        item.avarez,
        item.priceTotal,
        item.UserPrice,
        item.Id,
      ],
      (_, result) => {
        // console.log("result::::::", result);
      },
      (error) => {
        console.log("Error occurred while Update the item:", error);
      }
    );
  });
};

// تابع کمکی برای اضافه کردن ستون در صورت عدم وجود
export const alterOrderAddColumnIfNotExist = (columnName, columnType) => {
  db.transaction((tx) => {
    // بررسی وجود ستون
    tx.executeSql(
      `PRAGMA table_info(Orders)`,
      [],
      (_, result) => {
        const columns = [];
        for (let i = 0; i < result.rows.length; i++) {
          columns.push(result.rows.item(i).name);
        }

        if (!columns.includes(columnName)) {
          // اگر ستون وجود نداشت، اضافه کن
          tx.executeSql(
            `ALTER TABLE Orders ADD COLUMN ${columnName} ${columnType}`,
            [],
            () => console.log(`✅ Column ${columnName} added successfully`),
            (error) =>
              console.log(`❌ Error adding column ${columnName}:`, error)
          );
        } else {
          console.log(`ℹ Column ${columnName} already exists, skipping ALTER`);
        }
      },
      (error) => console.log("❌ PRAGMA error:", error)
    );
  });
};
export const alterOrderColumns = () => {
  alterOrderAddColumnIfNotExist("codeNahveT", "INTEGER");
  alterOrderAddColumnIfNotExist("nameNahveT", "TEXT");
  alterOrderAddColumnIfNotExist("UserPrice", "BIGINT");
};
