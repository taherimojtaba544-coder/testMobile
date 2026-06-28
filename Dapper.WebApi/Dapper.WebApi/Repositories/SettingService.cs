using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models.Setting;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class SettingService : ISettingService
    {
        private DapperUtility _dapperUtility;

        public SettingService(DapperUtility dapperUtitlity)
        {
            _dapperUtility = dapperUtitlity;
        }

        public async Task<IReadOnlyList<Dafater>> GetDafaters(string dbName)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "select * from Tablet_Dashboard_GetDafater";
            using(var connection=new SqlConnection(conStr))
            {
                connection.Open();  
                var result=await connection.QueryAsync<Dafater>(sql);
                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<menus>> GetMenus(string dbName, string user)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_GetMenus @codeKarbar";
            var values = new { codeKarbar = user };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<menus>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<SettingVersion>> GetSettingVersions(string dbName)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "select * from [b_Tanzimat_Tablet] where code=1";
           
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<SettingVersion>(sql);

                return result.ToList();
            }

        }

        public async Task<IReadOnlyList<TitleChangedVersion>> GetTitle(string dbName)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_GetVersionTitle";

            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<TitleChangedVersion>(sql);

                return result.ToList();
            }
        }
    }
}
