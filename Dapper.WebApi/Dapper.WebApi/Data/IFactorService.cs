using Dapper.WebApi.Models;
using Dapper.WebApi.Models.Froosh;

namespace Dapper.WebApi.Data
{
    public interface IFactorService
    {
        public Task<IReadOnlyList<FactorHeader>> GetFactorHeader(string dbname, string userCode, string? fromDate = null, string? toDate = null);
        public Task<IReadOnlyList<FactorBody>> GetFactorBody(string dbname, int num, int codeType);
        public Task<IReadOnlyList<BarFrooshHeader>> GetBarFrooshHeader(string dbname, string userCode, string? fromDate = null, string? toDate = null);
        public Task<IReadOnlyList<BarFrooshBody>> GetBarFrooshBody(string dbname, int num,int codeType);

        public Task<int> ConfirmOrder(string dbName, string userCode, string num_a, string sharh, string taeed, string date_taeed);
        public Task<int> ConfirmOrderSarparast(string dbName, string userCode, string num_a, string sharh, string taeed, string date_taeed,string taeedModirFroosh);
        public Task<int> EdidDescriptionOrder(string dbName, string userCode, string num_a, string sharh);

    }
}
