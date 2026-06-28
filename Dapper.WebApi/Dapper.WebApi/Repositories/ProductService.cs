using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using Dapper.WebApi.Models.BasicInfo;
using Dapper.WebApi.Models.Product;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class ProductService: IProductService
    {
        DapperUtility _dapperUtility;
        public ProductService(DapperUtility dapperUtility)
        {
            _dapperUtility = dapperUtility;
        }

        public async Task<IReadOnlyList<Kartex>> GetKartex(string dbName, string codeProduct, string codeStore)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName); 
            var sql = "exec Tablet_Dashboard_Kartex_kala @code_product,@code_store";
            var values = new {code_product= codeProduct, code_store = codeStore };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<Kartex>(sql, values);
                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<ListGheymat>> GetListGheymat(string dbName, int Id)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_ListGHeymat @code_df";
            var values = new { code_df = Id};
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<ListGheymat>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<MojodiKala>> GetMojodiKala(string dbName, string codeStore)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_MojodiKala @code_store";
            var values = new { code_store = codeStore };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<MojodiKala>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<Products>> GetProductList(string dbName)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "select code_product ,Name_product from Tablet_Dashboard_Products";
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<Products>(sql);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<ProductsWithFi>> GetProductListWithFi(string dbName,string codeGroup)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "";
            object values = null;
            if(codeGroup.Length<=0 || codeGroup=="0")
            {
                sql = "select * from Tablet_Dashboard_ProductsWithFi ";
            }
            else 
            {
                sql = "select * from Tablet_Dashboard_ProductsWithFi where CodeTabaghe=@CodeTabaghe";
                values = new { CodeTabaghe = codeGroup };
            }
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<ProductsWithFi>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<ProductRemain>> GetProductRemaining(string dbName, ProductRemain[] productRemain)
        {
            string strProduct = "";
            foreach (ProductRemain pr in productRemain)
            {
                strProduct += pr.ProductCode + ",";
            }
            if(strProduct.Length>0)
                strProduct=strProduct.Remove(strProduct.Length-1);
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_MojodiKala_specialProduct @strProduct";
            var values = new { strProduct = strProduct };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<ProductRemain>(sql, values);

                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<Stores>> GetStores(string dbName)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_GetStores";
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<Stores>(sql);

                return result.ToList();
            }
        }
    }
}
