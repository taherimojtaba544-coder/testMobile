using Dapper.WebApi.Data;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class InvoiceController : ControllerBase
    {
        private readonly IInvoiceRepository _repo;
        public InvoiceController(IInvoiceRepository repo)
        {
            _repo = repo;
        }
        [HttpGet("getMandeHesab")]
        public async Task<IActionResult> getMandeHesab(string dbName, string userCode)
        {
            var data=await _repo.GetMandeHesab(dbName,userCode);
            return Ok(data);
        }

        [HttpGet("GetMandeHesaOneCustomer")]
        public async Task<IActionResult> GetMandeHesaOneCustomer(string dbName, string codeTafzili)
        {
            var data = await _repo.GetMandeHesaOneCustomer(dbName, codeTafzili);
            return Ok(data);
        }

        [HttpGet("getInvoice")]
        public async Task<IActionResult> GetInvoice(string dbName,string codeTafzili)
        {
            var data = await _repo.GetInvoice(dbName, codeTafzili);
            return Ok(data);
        }
        [HttpGet("getCustomersGroup")]
        public async Task<IActionResult> GetCustomerGroup(string dbName)
        {
            var data = await _repo.GetCustomerGroup(dbName);
            return Ok(data);
        }
        [HttpGet("getCustomers")]
        public async Task<IActionResult> GetCustomers(string dbName, string userCode)
        {
            var data = await _repo.GetCustomers(dbName, userCode);
            return Ok(data);
        }


        [HttpGet("getMandeSenni")]
        public async Task<IActionResult> GetMandeSenni(string dbName, string date)
        {
            var data = await _repo.MandeSenni(dbName,date);
            return Ok(data);
        }
        [HttpGet("getCustomersTour")]
        public async Task<IActionResult> GetCustomersTour(string dbName, string userCode,string date)
        {
            var data = await _repo.GetCustomersTour(dbName, userCode,date);
            return Ok(data);
        }
    }
}
