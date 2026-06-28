using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using Dapper.WebApi.Models.Report_Dp;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class ReportService:IReportService
    {
        private DapperUtility _dapperUtility;
        public ReportService(DapperUtility dapperUtility)
        {
            _dapperUtility = dapperUtility;
        }

        public async Task<IEnumerable<CheckBanafshNotRegistred>> GetCheckBanafshNotRegistred(string dbName,int codeKarbar)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_CheckBanafsh_taeedNashode @karbar";
            var values = new { karbar = codeKarbar };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<CheckBanafshNotRegistred>(sql,values);

                return result.ToList();
            }
        }

        public async Task<IEnumerable<ElamieCheckBargashti>> GetElamieCheckBargashti(string dbName, int codeKarbar)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec [Tablet_Dashboard_ElamieCheckBargashti] @karbar";
            var values = new { karbar = codeKarbar };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<ElamieCheckBargashti>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<HadafFroosh>> GetHadafFroosh(string dbName,string codeKarbar, string mah, string year)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);

            string sql = @"exec Tablet_Dashboard_HadafFroosh @karbar,@mah,@year";

            var values = new { karbar = codeKarbar, mah = mah, year = year };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<HadafFroosh>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IEnumerable<MapPoint>> GetMapPoints(string dbName, string codeKarbar, string curDate)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec [Sp_TabletVisitorRoutes] @UserCode,@Date";
            var values = new { UserCode = codeKarbar, Date = curDate };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<MapPoint>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IEnumerable<MoghayeratKharidSefaresh>> GetMoghayeratResSef(string dbName)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec [Tablet_Dashboard_MoghayertKharidSefaresh] ";
            
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<MoghayeratKharidSefaresh>(sql);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<VisitorRoute>> GetVisitorRoute(string dbName, string codeKarbar, string date,string sw)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec [Tablet_Dashboard_VisitorRoutes] @UserCode,@Date,@sw";
            var values = new { UserCode = codeKarbar, Date = date, sw = sw };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<VisitorRoute>(sql,values);

                return result.ToList();
            }
        }

        public async Task<IEnumerable<VisitorRouteVisit>> GetVisitorRouteVisits(string dbName, string codeKarbar, string date)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec [Tablet_Dashboard_VisitorRouteVisits] @UserCode,@Date";
            var values = new { UserCode = codeKarbar, Date = date };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<VisitorRouteVisit>(sql, values);
                return result.ToList();
            }
        }
    }
}
