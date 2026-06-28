using Dapper.WebApi.Models;
namespace Dapper.WebApi.Data
{
    public interface IUserRepository
    {
        Task<User> GetUser(int user, string pass);
        Task<IReadOnlyList<UserVisitor>> GetUserVisitor();
        Task<IEnumerable<DatabaseList>> GetDatabaseLists(int user);

        Task<DatabaseList> UpdateAvtiveDbAsync(DatabaseList entity);
    }
}
