using Dapper.WebApi.Data;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ReportController : ControllerBase
    {
        private readonly IReportService _repo;
        public ReportController(IReportService repo)
        {
            _repo=repo;
        }
        [HttpGet("getMoghayeratResSef")]
        public async Task<IActionResult> GetMoghayeratResSef(string dbname)
        {
            var data = await _repo.GetMoghayeratResSef(dbname);
            return Ok(data);
        }

        [HttpGet("getHadafFroosh")]
        public async Task<IActionResult> GetHadafFroosh(string dbName,string karbar,string mah,string year)
        {
            var data=await _repo.GetHadafFroosh(dbName, karbar, mah, year);
            return Ok(data);
        }
        [HttpGet("getVisitorRoute")]
        public async Task<IActionResult> GetVisitorRuote(string dbName, string codeKarbar, string date, string sw)
        {
            var data = await _repo.GetVisitorRoute(dbName, codeKarbar,date,sw);
            return Ok(data);
        }

        [HttpGet("getCheckBanafshNotRegistred")]
        public async Task<IActionResult> GetCheckBanafshNotRegistred(string dbname,int codeKarbar)
        {
            var data = await _repo.GetCheckBanafshNotRegistred(dbname,codeKarbar);
            return Ok(data);
        }
        [HttpGet("getElamieCheckBargashti")]
        public async Task<IActionResult> getElamieCheckBargashti (string dbname, int codeKarbar)
        {
            var data = await _repo.GetElamieCheckBargashti(dbname, codeKarbar);
            return Ok(data);
        }

        [HttpGet("getMapPoints")]
        public async Task<IActionResult> GetMapPoints(string dbName, string codeKarbar, string curDate)
        {
            var data = await _repo.GetMapPoints(dbName, codeKarbar, curDate);
            return Ok(data);
        }
        [HttpGet("getVisitorRouteVisits")]
        public async Task<IActionResult> GetVisitorRouteVisits(string dbName, string codeKarbar, string date)
        {
            var data = await _repo.GetVisitorRouteVisits(dbName, codeKarbar, date);
            return Ok(data);
        }
    }
}
