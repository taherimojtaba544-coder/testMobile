using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class UserRepository : IUserRepository
    {
        private DapperUtility _dapperUtitlity;
        public UserRepository(DapperUtility dapperUtitlity)
        {
            _dapperUtitlity = dapperUtitlity;
        }


        public async Task<IEnumerable<DatabaseList>> GetDatabaseLists(int user)
        {
            var sql = "exec GetDatabase @user,1,''";
            var values = new { user = user };
            using(var connection = _dapperUtitlity.GetDefaultConnection())
            {
                connection.Open();
                var result = await connection.QueryAsync<DatabaseList>(sql, values);
                
                return result.ToList();
            }
        }

        public async Task<User> GetUser(int user, string pass)
        {
            var sql = "exec checkUser @user, @pass";
            var values = new { user = user, pass = pass };
            using (var connection =_dapperUtitlity.GetDefaultConnection())  
            {

                    connection.Open();
                    var result = await connection.QueryFirstAsync<User>(sql, values);
                    return result;

            }
        }

        public async Task<IReadOnlyList<UserVisitor>> GetUserVisitor()
        {

            var sql = "select * from master.dbo.Tablet_Dashboard_Visitors";
          
            using (var connection = _dapperUtitlity.GetDefaultConnection())
            {
                connection.Open();
                var result = await connection.QueryAsync<UserVisitor>(sql);
                return result.ToList();
            }
        }

        public async Task<DatabaseList> UpdateAvtiveDbAsync(DatabaseList entity)
        {
            var sql = "exec GetDatabase @user,2,@nameDb";
            var values = new { user = entity.UserCode, nameDb=entity.DatabaseName };
            using (var connection = _dapperUtitlity.GetDefaultConnection())
            {
                connection.Open();
                var result = await connection.QueryFirstAsync<DatabaseList>(sql, values);
                return result;
            }
        }
    }
}
