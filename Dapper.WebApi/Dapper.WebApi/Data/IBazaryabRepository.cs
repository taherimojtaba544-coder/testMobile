using Dapper.WebApi.Models;
using Dapper.WebApi.Models.ControlFroosh;

namespace Dapper.WebApi.Data
{
    public interface IBazaryabRepository
    {
        Task<IEnumerable<BazaryabSarjam>> GetBazaryabSarjam(string dbName,string fromDate, string toDate,string karbar);
        Task<IReadOnlyList<VisitorPerformance>> GetVisitorPerformances(string dbName, string fromDate, string toDate, string karbar);
        Task<IReadOnlyList<OrderResived>> GetOrderResiveds(string dbName, string userCode);
        Task<IReadOnlyList<OrderResived>> GetOrderSarparast(string dbName, string userCode);
    }
}
