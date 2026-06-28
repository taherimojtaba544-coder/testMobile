using Dapper.WebApi.Models;
using Dapper.WebApi.Models.Report_Dp;

namespace Dapper.WebApi.Data
{
    public interface IReportService
    {
        Task<IEnumerable<MoghayeratKharidSefaresh>> GetMoghayeratResSef(string dbName);
        Task<IReadOnlyList<HadafFroosh>>GetHadafFroosh(string dbName,string codeKarbar, string mah, string year);
        Task<IReadOnlyList<VisitorRoute>>GetVisitorRoute(string dbName,string codeKarbar, string date,string sw);
        Task<IEnumerable<CheckBanafshNotRegistred>> GetCheckBanafshNotRegistred(string dbName,int codeKarbar);
        Task<IEnumerable<ElamieCheckBargashti>> GetElamieCheckBargashti(string dbName, int codeKarbar);
        Task<IEnumerable<MapPoint>> GetMapPoints(string dbName, string codeKarbar,string curDate);
        Task<IEnumerable<VisitorRouteVisit>> GetVisitorRouteVisits(string dbName, string codeKarbar, string date);

    }
}
