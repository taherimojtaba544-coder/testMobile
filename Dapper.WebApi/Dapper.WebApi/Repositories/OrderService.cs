using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using Dapper.WebApi.Models.BasicInfo;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class OrderService : IOrderService
    {
        private DapperUtility _dapperUtility;
        public OrderService(DapperUtility dapperUtility)
        {
            _dapperUtility = dapperUtility;
        }

        public async Task<List<OrdersNumber>> GetLastStateOfOrdersByNum(string dbname, List<int> Num_a)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = "select * from Tablet_Dashboard_LastStateOfOrder where num_a in @Num_a";
                       
            var values = new { Num_a = Num_a };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<OrdersNumber>(sql, values);
                return result.ToList();
            }
        }

        public async Task<int> InsertNewCustomer(string dbname, List<Customers> customer)
        {
        
            string conStr = _dapperUtility.CreateConnectionString(dbname);

            using (var connection = new SqlConnection(conStr))
            {
               
                    connection.Open();
                    var parameters = new
                    {
                        CustomerCode = customer[0].CodeTafzil,
                        CustomerName = customer[0].Title,
                        Address = customer[0].Address,
                        Tel = customer[0].Tel,
                        Mobile = customer[0].mobile,
                        StoreNam = customer[0].OnvanFrooshgah,
                        CodeTabaghe = customer[0].CodeTabaghe,
                        CodeMelli = customer[0].codeMelli,
                        VisitorCode = customer[0].VisitorCode,
                        Tozihat = customer[0].tozihat,
                        Lat = customer[0].Lat,
                        Lon = customer[0].Lon
                    };

                    int id = await connection.ExecuteAsync("Tablet_Dashboard_NewCustomer", parameters, commandType: System.Data.CommandType.StoredProcedure);
                    return id;
                
              
            }
           
        }

        //public async Task<int> InsertOrderDet(string dbname, OrderDet orderDet)
        //{
        //    string conStr = _dapperUtility.CreateConnectionString(dbname);
        //    var sql = @"exec Tablet_Dashboard_AddOrder_Det  
        //                    @ShomareInServer,@Shomare , @productCode ,@Quantity , @Meghdar ,
        //                    @basePrice ,@Price , @Discount ,@PriceKhales , @avarez ,@priceTotal ,
        //                    @minPrice ,@maxPrice , @OfferPrice  ";

        //    using (var connection = new SqlConnection(conStr))
        //    {
        //        connection.Open();
        //        int Shomare = await connection.ExecuteScalarAsync<int>(sql, orderDet);
        //        return Shomare;


        //    }
        //}
        public async Task<int> InsertOrderDet(string dbname, List<OrderDet> orderDetList)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);

            string sql = @"exec Tablet_Dashboard_AddOrder_Det  
                        @ShomareInServer,@Shomare , @productCode ,@Quantity , @Meghdar ,
                        @basePrice ,@Price , @Discount ,@PriceKhales , @avarez ,@priceTotal ,
                        @minPrice ,@maxPrice , @UserPrice  ";

            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                int totalShomare = 0;
                foreach (var orderDet in orderDetList)
                {
                    int Shomare = await connection.ExecuteScalarAsync<int>(sql, orderDet);
                    totalShomare += Shomare;
                }
                return totalShomare;
            }
        }

        public async Task<int> InsertOrderHead(string dbname, OrderHead orderHead)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = @"exec Tablet_Dashboard_AddOrder @Shomare, @DateInsert, @CodeTafzil, @priceTotal
                        ,@latOrder,@lonOrder,@Sharh,@Codekarbar,@OrderingName,@codeNahveT";
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                int Shomare = await connection.ExecuteScalarAsync<int>(sql, orderHead);
                return Shomare;

                
            }
        }

        public async Task<List<OrderWithLastState>> ReportOrders(string dbname, string FromDate, string ToDate,string karbar)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = "exec Tablet_Dashboard_OrderswithState @FromDate,@ToDate,@Karbar";
              

            var values = new { FromDate = FromDate, ToDate= ToDate,karbar=karbar };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<OrderWithLastState>(sql, values);
                return result.ToList();
            }
        }

        public async Task<int> ResendableOrder(string dbname, int Num_a,string code_tafzili,string code_bazaryab)
        {
            
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = @"exec Tablet_Dashboard_ResendableOrder @Num_a,@code_tafzili,@code_bazaryab";

            var values = new { Num_a = Num_a ,code_tafzili=code_tafzili,code_bazaryab=code_bazaryab};
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                int result = await connection.ExecuteScalarAsync<int>(sql, values);
                return result;
                
            }
        }
        public async Task<IReadOnlyList<ListVisitor>> GetListVisitor(string dbname, string karbar)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = "exec Tablet_Dashboard_ListVisitor @Karbar";
            var values = new {  karbar = karbar };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<ListVisitor>(sql, values);
                return result.ToList();
            }

        }

        public async Task<IReadOnlyList<NotOrderingReasons>> GetReasonsNotOrdering(string dbname)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = "select * from   Pakhsh_NotOrderingsReasons";
         
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<NotOrderingReasons>(sql);
                return result.ToList();
            }
        }

        public async Task<int> InsertNotOrdering(string dbname, string customerCode
           , string customerName  , string reason, string lat, string lon,string karbar)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = @"exec Tablet_Dashboard_AddNotOrdering  @CustomerCode, @CustomerName,@Reason,@lat,@lon,@karbar";

            var values = new { CustomerCode = customerCode, CustomerName = customerName, Reason = reason,
                            lat=lat,lon=lon,karbar= karbar
            };

            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                int Shomare = await connection.ExecuteScalarAsync<int>(sql, values);
                int aaa = 0;
                return Shomare;


            }

        }

        public async Task<IReadOnlyList<NahveTasvie>> GetNahveTasvie(string dbname)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = "select * from   Tablet_Dashboard_NahveTasvie";

            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<NahveTasvie>(sql);
                return result.ToList();
            }
        }
    }
}
