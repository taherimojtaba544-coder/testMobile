namespace Dapper.WebApi.Data
{
    public interface ICategoryRepository
    {
        Task<IReadOnlyList<Category>> GetAll(string dbName);

    }
}
