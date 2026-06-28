import * as SQLite from "expo-sqlite";
const db = SQLite.openDatabase("myDatabase.db");

export const createTableLastStateOfOrder = () => {
  console.log("Create Done");
  db.transaction((tx) => {
    console.log("begin create");
    tx.executeSql(
      "CREATE TABLE IF NOT EXISTS LastStateOfOrder  (Id INTEGER PRIMARY KEY autoincrement, " +
        " num_a int NOT NULL, Sharh TEXT  NULL, " +
        " TaeedSarparast int NULL, TaeedModirFroosh int NULL, " +
        " InvoiceNumber int NULL " +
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

export const getOrdersWithLastState = (callback) => {
  db.transaction((tx) => {
    tx.executeSql(
      "SELECT  Shomare,DateInsert,CodeTafzil,TitleTafzil, " +
        " sum(priceTotal) as priceTotal,CodeTabaghe,NameTabaghe,ShomareInServer " +
        " ,latOrder,lonOrder,Orders.Sharh as Sharh,CodeKarbar " +
        " ,L1.Sharh as tozihat,L1.taeedSarparast,L1.TaeedModirFroosh,L1.InvoiceNumber,Orders.OrderingName,codeNahveT,nameNahveT" +
        "  FROM Orders " +
        " left outer join LastStateOfOrder as L1  on L1.num_a=Orders.ShomareInServer " +
        "group by Shomare,DateInsert,CodeTafzil,TitleTafzil,CodeTabaghe,NameTabaghe,ShomareInServer " +
        " ,latOrder,lonOrder,Orders.Sharh,CodeKarbar" +
        ",L1.Sharh ,L1.taeedSarparast,L1.TaeedModirFroosh,L1.InvoiceNumber,Orders.OrderingName,codeNahveT,nameNahveT" +
        " order by Shomare desc ;",

      [],
      (_, result) => {
        const items = [];
        for (let i = 0; i < result.rows.length; i++) {
          items.push(result.rows.item(i));
        }
        console.log("items-------------------------------", items);
        callback(items);
      },
      (error) => {
        console.log("Error occurred while retrieving items:", error);
      }
    );
  });
};

export const insertLastStateOfOrder = (item) => {
  console.log("num_a num_a:", item.num_a);
  db.transaction((tx) => {
    tx.executeSql(
      " INSERT INTO LastStateOfOrder ( num_a,Sharh,TaeedSarparast,TaeedModirFroosh,InvoiceNumber)  " +
        " VALUES (?,?,?,?,?);",

      [
        item.num_a,
        item.sharh,
        item.taeedSarparast,
        item.taeedModirFroosh,
        item.invoiceNumber,
      ],
      (_, result) => {
        //  console.log("result::::::", result);
      },
      (error) => {
        console.log("Error inserting the item insertLastStateOfOrder:", error);
      }
    );
  });
};

export const dropLastStateOfOrder = () => {
  console.log("Drop begin۱");
  db.transaction((tx) => {
    tx.executeSql(
      "drop table LastStateOfOrder",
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
