using Dapper.WebApi.Models;

namespace Dapper.WebApi.Data
{
    public interface ILocationService
    {
        public Task<int> Insertlocation(string dbName, Location location);
    }
}
