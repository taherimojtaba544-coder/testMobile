using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using Dapper.WebApi.Models.Froosh;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class FactorService:IFactorService
    {
        private DapperUtility _dapperUtility;
        public FactorService(DapperUtility dapperUtility)
        {
            _dapperUtility = dapperUtility;
        }

        public async Task<int> ConfirmOrder(string dbName, string userCode, string num_a, string sharh, string taeed, string date_taeed)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_Confirm_Order  1,@userCode ,@num_a ,@sharh, @taeed , @date_taeed,0 ";
            var values = new { userCode= userCode, num_a= num_a, sharh= sharh, taeed= taeed, date_taeed= date_taeed };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.ExecuteAsync (sql, values);

                return result;
            };
        }

        public async Task<int> ConfirmOrderSarparast(string dbName, string userCode, string num_a, string sharh, string taeed, string date_taeed, string taeedModirFroosh)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_Confirm_Order  2,@userCode ,@num_a ,@sharh, @taeed , @date_taeed,@taeedModirFroosh ";
            var values = new { userCode = userCode, num_a = num_a, sharh = sharh, taeed = taeed, date_taeed = date_taeed, taeedModirFroosh= taeedModirFroosh };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.ExecuteAsync(sql, values);

                return result;
            };
        }

        public async Task<int> EdidDescriptionOrder(string dbName, string userCode, string num_a, string sharh)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_Confirm_Order  3,@userCode ,@num_a ,@sharh, 0 , '',0 ";
            var values = new { userCode = userCode, num_a = num_a, sharh = sharh };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.ExecuteAsync(sql, values);

                return result;
            };
        }

        public async Task<IReadOnlyList<BarFrooshBody>> GetBarFrooshBody(string dbname, int num, int codeType)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = "exec Tablet_Dashboard_GetFactorVBar @num_a,@code_type_a";
            var values = new { num_a = num, code_type_a = codeType };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<BarFrooshBody>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<BarFrooshHeader>> GetBarFrooshHeader(string dbname, string userCode, string? fromDate = null, string? toDate = null)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = "select * from [Tablet_Dashboard_BarFrooshHeader] " +
                " where VisitorCode=case when  @VisitorCode in  " +
                " (select code_rm from pakhsh_ran_moz where noe=3 ) " +
                " then @VisitorCode else VisitorCode end ";

            if (!string.IsNullOrEmpty(fromDate))
            {
                sql += " and Date_insert >= @fromDate ";
            }
            if (!string.IsNullOrEmpty(toDate))
            {
                sql += " and Date_insert <= @toDate ";
            }
            sql += " order by num desc";

            var values = new { VisitorCode = userCode, fromDate = fromDate, toDate = toDate };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<BarFrooshHeader>(sql, values);
                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<FactorBody>> GetFactorBody(string dbname,int num,int codeType)
        {
            string conStr = _dapperUtility.CreateConnectionString( dbname);
            var sql = "exec Tablet_Dashboard_GetFactorVBar @num_a,@code_type_a";
            var values = new { num_a = num , code_type_a = codeType };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<FactorBody>(sql, values);

                return result.ToList();
            }

        }

        public async Task<IReadOnlyList<FactorHeader>> GetFactorHeader(string dbname, string userCode, string? fromDate = null, string? toDate = null)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbname);
            var sql = "select * from Tablet_Dashboard_FactorHeader " +
                " where VisitorCode=case when  @VisitorCode in  " +
                " (select code_rm from pakhsh_ran_moz where noe=3 ) " +
                " then @VisitorCode else VisitorCode end ";

            if (!string.IsNullOrEmpty(fromDate))
            {
                sql += " and Date_insert >= @fromDate ";
            }
            if (!string.IsNullOrEmpty(toDate))
            {
                sql += " and Date_insert <= @toDate ";
            }
            sql += " order by num desc";
           
            var values = new { VisitorCode = userCode, fromDate = fromDate, toDate = toDate };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<FactorHeader>(sql, values);
                return result.ToList();
            }
        }

 
    }
}
