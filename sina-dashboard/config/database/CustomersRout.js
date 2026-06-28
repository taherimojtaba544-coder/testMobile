import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabase("myDatabase.db");
//--------------------------Begin Customers------------------------------------------
export const createTableCustomerTour = () => {
  console.log("begin create customers");
  db.transaction((tx) => {
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS CustomersTour (codeTafzil TEXT PRIMARY KEY , " +
        " title TEXT NOT NULL,address TEXT  NUll, " +
        " tel TEXT NULL,codeTabaghe TEXt NULL, " +
        " nameTabaghe TEXT NULL,mobile TEXT NULL,codeMelli TEXT NULL " +
        " ,OnvanFrooshgah TEXT NULL ,tozihat TEXT NULL,Lat TEXT NULL,Lon TEXT NULL,VisitorCode TEXT NULL);",
      [],
      (txtObj, resultSet) => {
        console.log(resultSet);
        console.log(" create customersTour done");
      },
      (txtObj, error) => {
        console.log("Error occurred while creating the table:", error);
      }
    );
  });
};

export const getCustomersTour = (callback) => {
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM CustomersTour;",
      [],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        console.log("select ", items);
        console.log(items);
        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items:", error);
      }
    );
  });
};

export const getOneCustomerTour = (codetafzil, callback) => {
  console.log("select ", codetafzil);
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT * FROM CustomersTour where codeTafzil=?;",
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

export const insertCustomerTour = (
  codeTafzil,
  title,
  address,
  tel,
  codeTabaghe,
  nameTabaghe
) => {
  db.transaction((tx) => {
    console.log("insert Customer");
    tx.executeSql(
      "INSERT INTO CustomersTour (codeTafzil,title,address,tel,codeTabaghe,nameTabaghe) VALUES (?,?,?,?,?,?);",
      [codeTafzil, title, address, tel, codeTabaghe, nameTabaghe],
      (_, result) => {
        // console.log("result::::::", result);
      },
      (error) => {
        console.log("Error inserting the item insertCustomerTour:", error);
      }
    );
  });
};

export const deleteAllCustomerTour = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "DELETE FROM CustomersTour ;",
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
export const dropCustomerTour = () => {
  db.transaction((tx) => {
    tx.executeSql(
      "drop table CustomersTour",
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
