using Dapper.WebApi.Data;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BazaryabController : ControllerBase
    {
        private readonly IBazaryabRepository _repo;
        public BazaryabController(IBazaryabRepository repo)
        {
            _repo = repo;
        }
        [HttpGet("getBazaryabSarjam")]
        public async Task<IActionResult> GetBazaryabSarjam(string dbname, string fromDate, string toDate,string karbar)
        {
            var data = await _repo.GetBazaryabSarjam(dbname,fromDate,toDate,karbar);
            return Ok(data);
        }
        [HttpGet("getOrderResiveds")]
        public async Task<IActionResult> GetOrderResiveds(string dbname,string userCode)
        {
            var data = await _repo.GetOrderResiveds(dbname, userCode);
            return Ok(data);
        }
        [HttpGet("getOrderSarparast")]
        public async Task<IActionResult> GetOrderSarparast(string dbname, string userCode)
        {
            var data = await _repo.GetOrderSarparast(dbname, userCode);
            return Ok(data);
        }
        [HttpGet("getVisitorPerformance")]
        public async Task<IActionResult> GetVisitorPerformance(string dbname, string fromDate, string toDate, string karbar)
        {
            var data = await _repo.GetVisitorPerformances(dbname, fromDate, toDate, karbar);
            return Ok(data);
        }
    }
}
