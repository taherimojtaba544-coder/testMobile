
using Dapper.WebApi.Data;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class FactorController : ControllerBase
    {
        private readonly IFactorService _repo;
        public FactorController(IFactorService repo)
        {
            _repo = repo;
        }
     
        [HttpGet("getFactors")]
        public async Task<IActionResult> GetFactors(string dbname, string userCode, string? fromDate = null, string? toDate = null)
        {
            var data = await _repo.GetFactorHeader(dbname, userCode, fromDate, toDate);
            return Ok(data);
        }
        [HttpGet("getBarFroosh")]
        public async Task<IActionResult> GetBarFroosh(string dbname, string userCode, string? fromDate = null, string? toDate = null)
        {
            var data = await _repo.GetBarFrooshHeader(dbname, userCode, fromDate, toDate);
            return Ok(data);
        }

        [HttpGet("getFactorBody")]
        public async Task<IActionResult> GetFactorBody(string dbname, int num,int codeType)
        {
            var data = await _repo.GetFactorBody(dbname,num,codeType);
            return Ok(data);
        }

        [HttpGet("getBarFrooshBody")]
        public async Task<IActionResult> GetBarFrooshBody(string dbname, int num, int codeType)
        {
            var data = await _repo.GetBarFrooshBody(dbname, num, codeType);
            return Ok(data);
        }

        [HttpGet("confirmOrder")]
        public async Task<IActionResult> ConfirmOrder(string dbName, string userCode, string num_a, string sharh, string taeed, string date_taeed)
        {
            var data = await _repo.ConfirmOrder(dbName, userCode, num_a, sharh, taeed, date_taeed);
            return Ok(data);
        }

        [HttpGet("confirmOrderSarparast")]
        public async Task<IActionResult> ConfirmOrderSarparast(string dbName, string userCode, string num_a, string sharh, string taeed, string date_taeed, string taeedModirFroosh)
        {
            var data = await _repo.ConfirmOrderSarparast(dbName, userCode, num_a, sharh, taeed, date_taeed, taeedModirFroosh);
            return Ok(data);
        }
        [HttpGet("edidDescriptionOrder")]
        public async Task<IActionResult> EdidDescriptionOrder(string dbName, string userCode, string num_a, string sharh)
        {
            var data = await _repo.EdidDescriptionOrder(dbName, userCode, num_a, sharh);
            return Ok(data);
        }
    }
}
