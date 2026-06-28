import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("myDatabase.db");
//--------------------------Begin Customers------------------------------------------
export const createTableCustomer = () => {
  console.log("begin create customers");
  db.transaction((tx) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS Customers (codeTafzil TEXT PRIMARY KEY , " +
        " title TEXT NOT NULL,address TEXT  NUll, " +
        " tel TEXT NULL,codeTabaghe TEXt NULL, " +
        " nameTabaghe TEXT NULL,mobile TEXT NULL,codeMelli TEXT NULL " +
        " ,OnvanFrooshgah TEXT NULL ,tozihat TEXT NULL,Lat TEXT NULL,Lon TEXT NULL,VisitorCode TEXT NULL);",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
        console.log(" create customers done");
      },
      (txtObj, error) => {
        console.log("Error occurred while creating the table:", error);
      }
    );
  });
};

export const getCustomers = (callback) => {
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM Customers;",
      [],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        //  console.log("select ", items);
        // console.log(items);
        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items:", error);
      }
    );
  });
};

export const getOneCustomer = (codetafzil, callback) => {
  console.log("select ", codetafzil);
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM Customers where codeTafzil=?;",
      [codetafzil],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        console.log(items);
        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items:", error);
      }
    );
  });
};

export const insertCustomer = (
  codeTafzil,
  title,
  address,
  tel,
  codeTabaghe,
  nameTabaghe
) => {
  db.transaction((tx) => {
    //console.log("insert Customer");
    tx.executeSql(
      "INSERT INTO Customers (codeTafzil,title,address,tel,codeTabaghe,nameTabaghe) VALUES (?,?,?,?,?,?);",
      [codeTafzil, title, address, tel, codeTabaghe, nameTabaghe],
      (_, result) => {
        // console.log("result::::::", result);
      },
      (error) => {
        console.log("Error inserting the item insertCustomer :", error);
      }
    );
  });
};
export const insertCustomerFromDevice = (
  codeTafzil,
  title,
  address,
  tel,
  codeTabaghe,
  nameTabaghe,
  mobile,
  codeMelli,
  OnvanFrooshgah,
  tozihat,
  Lat,
  Lon,
  VisitorCode,
  onSuccess,
  onError
) => {
  db.transaction((tx) => {
    console.log("insert Customer");
    console.log("codeTafzil ", codeTafzil);
    console.log("title ", title);
    console.log("address ", address);
    console.log("tel ", tel);
    console.log("codeTabaghe ", codeTabaghe);
    console.log("nameTabaghe ", nameTabaghe);
    console.log("mobile ", mobile);
    console.log("codeMelli ", codeMelli);
    console.log("OnvanFrooshgah ", OnvanFrooshgah);
    console.log("tozihat ", tozihat);

    tx.executeSql(
      "INSERT INTO Customers (codeTafzil,title,address,tel,codeTabaghe,nameTabaghe" +
        " ,mobile,codeMelli,OnvanFrooshgah,tozihat,Lat,Lon,VisitorCode ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?);",
      [
        codeTafzil,
        title,
        address,
        tel,
        codeTabaghe,
        nameTabaghe,
        mobile,
        codeMelli,
        OnvanFrooshgah,
        tozihat,
        Lat,
        Lon,
        VisitorCode,
      ],
      (_, result) => {
        //  console.log("result::::::", result);
        onSuccess(result); // فراخوانی callback onSuccess با نتیجه اجرای دستور
      },
      (error) => {
        console.log(
          "Error inserting the item insertCustomerFromDevice :",
          error
        );
        onError(error); // فراخوانی callback onError با خطا
      }
    );
  });
};
export const deleteAllCustomer = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM Customers ;",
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
export const dropCustomer = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "drop table Customers",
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
//--------------------------End  Customers------------------------------------------
