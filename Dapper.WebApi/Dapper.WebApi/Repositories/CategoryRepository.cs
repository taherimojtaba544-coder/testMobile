using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class CategoryRepository : ICategoryRepository
    {
      
        private DapperUtility _dapperUtility;

        public CategoryRepository(DapperUtility dapperUtitlity)
        {
            _dapperUtility = dapperUtitlity;
        }

        public async Task<IReadOnlyList<Category>> GetAll(string dbName)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "select Code_category,Name_category from Tablet_Dashboard_Category";
            
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<Category>(sql);

                return result.ToList();
            }
        }
    }
}
