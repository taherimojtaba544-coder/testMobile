using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using Dapper.WebApi.Models.ControlFroosh;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class BazaryabRepository: IBazaryabRepository
    {
        DapperUtility _dapperUtility;
        public BazaryabRepository(DapperUtility dapperUtility)
        {
            _dapperUtility = dapperUtility;
        }

        public async Task<IEnumerable<BazaryabSarjam>> GetBazaryabSarjam(string dbName, string fromDate, string toDate,string karbar)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_Bazaryab_Sarjame @fromDate,@toDate,@karbar";
            var values = new { fromDate = fromDate, toDate= toDate, karbar= karbar };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<BazaryabSarjam>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<OrderResived>> GetOrderResiveds(string dbName,  string userCode)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec SP_ControlFroosh 1,@code_karbar,'','' ";
            var values = new { code_karbar = userCode };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<OrderResived>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<OrderResived>> GetOrderSarparast(string dbName, string userCode)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec SP_ControlFroosh_ModirFroosh 1,@code_karbar,'','' ";
            var values = new { code_karbar = userCode };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<OrderResived>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<VisitorPerformance>> GetVisitorPerformances(string dbName, string fromDate, string toDate, string karbar)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_VisitorPerformance @fromDate,@toDate,@karbar";
            var values = new { fromDate = fromDate, toDate = toDate, karbar = karbar };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<VisitorPerformance>(sql, values);

                return result.ToList();
            }
        }
    }
}
