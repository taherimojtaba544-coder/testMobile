using Dapper.WebApi.Models;
using Dapper.WebApi.Models.BasicInfo;
using Dapper.WebApi.Models.Product;

namespace Dapper.WebApi.Data
{
    public interface IProductService
    {
        public Task<IReadOnlyList<ListGheymat>> GetListGheymat(string dbName, int Id);
        public Task<IReadOnlyList<MojodiKala>> GetMojodiKala(string dbName, string codeStore);
        public Task<IReadOnlyList<Products>> GetProductList(string dbName);
        public Task<IReadOnlyList<Kartex>> GetKartex(string dbName,string codeProduct, string codeStore);

        public Task<IReadOnlyList<ProductsWithFi>> GetProductListWithFi(string dbName,string codeGroup);
        public Task<IReadOnlyList<ProductRemain>> GetProductRemaining(string dbName, ProductRemain[] productRemain);


        public Task<IReadOnlyList<Stores>> GetStores(string dbName);

    }
}
