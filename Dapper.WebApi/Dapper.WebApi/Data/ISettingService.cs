using Dapper.WebApi.Models.Setting;

namespace Dapper.WebApi.Data
{
    public interface ISettingService
    {
        Task<IReadOnlyList<SettingVersion>> GetSettingVersions(string dbName);
        Task<IReadOnlyList<TitleChangedVersion>> GetTitle(string dbName);
        Task<IReadOnlyList<menus>> GetMenus(string dbName,string user);
        Task<IReadOnlyList<Dafater>>GetDafaters(string dbName); 
    }
    
}
