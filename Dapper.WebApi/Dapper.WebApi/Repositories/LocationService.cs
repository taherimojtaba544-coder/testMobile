using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class LocationService : ILocationService
    {
        private DapperUtility _dapperUtility;

        public LocationService(DapperUtility dapperUtility)
        {
            _dapperUtility = dapperUtility;
        }

        public async Task<int> Insertlocation(string dbName, Location location)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "INSERT INTO [dbo].[location]([lat],[lon],[dateTime],recordType,persianDate,codeKarbar) " +
                " VALUES (@lat,@lon,@dateTime,@recordType,@persianDate,@codeKarbar)";
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
               // int Sh = await connection.ExecuteAsync(sql, location);
               int Sh = await connection.ExecuteScalarAsync<int>(sql, location);
                return Sh;


            }
        }
    }
}
