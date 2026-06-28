using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class OrderController : ControllerBase
    {
        private readonly IOrderService _repo;

        public OrderController(IOrderService repo)
        {
            _repo = repo;
        }

        [HttpPost("addOrderHead")]
        public async Task<IActionResult> AddOrderHead(string dbname, OrderHead orderHead)
        {
            int newOrderId = await _repo.InsertOrderHead(dbname, orderHead);
            return Ok(newOrderId);
        }
        [HttpPost("addOrderDet")]
        public async Task<IActionResult> AddOrderDet(string dbname, List<OrderDet> orderDet)
        {
            int newOrderId = await _repo.InsertOrderDet(dbname, orderDet);
            return Ok(newOrderId);


            
        }
        [HttpPost("insertNewCustomer")]
        public async Task<IActionResult> InsertNewCustomer(string dbname, List<Customers> customer)
        {
            int id = await _repo.InsertNewCustomer(dbname, customer);
            return Ok(id);
        }


        [HttpPost("getLastStateOfOrdersByNum")]
        public async Task<IActionResult> GetLastStateOfOrdersByNum([FromQuery] string dbName, List<int> Num_a)
        {
            var data = await _repo.GetLastStateOfOrdersByNum(dbName, Num_a);
            return Ok(data);
        }
        [HttpGet("getResendableOrder")]
        public async Task<IActionResult> GetResendableOrder(string dbname, int Num_a, string code_tafzili, string code_bazaryab)
        {
            var data = await _repo.ResendableOrder(dbname,Num_a, code_tafzili, code_bazaryab);
            return Ok(data);
        }
        [HttpGet("getReportOrder")]
        public async Task<IActionResult> GetReportOrder(string dbname,  string FromDate, string ToDate,string karbar)
        {
            var data = await _repo.ReportOrders(dbname,FromDate,ToDate,karbar);
            return Ok(data);
        }

        [HttpGet("getListVisitor")]
        public async Task<IActionResult> GetListVisitor(string dbname, string karbar)
        {
            var data = await _repo.GetListVisitor(dbname, karbar);
            return Ok(data);
        }
        [HttpGet("getReasonsNotOrdering")]
        public async Task<IActionResult> GetReasonsNotOrdering(string dbname)
        {
            var data = await _repo.GetReasonsNotOrdering(dbname);
            return Ok(data);
        }
        [HttpPost("addNotOrdering")]
        public async Task<IActionResult> AddNotOrdering(string dbname, string customerCode
           , string customerName, string reason, string lat, string lon,string karbar)
        {
            int id = await _repo.InsertNotOrdering(dbname, customerCode, customerName, reason,lat,lon, karbar);
            return Ok(id);
        }
        [HttpGet("getNahveTasvie")]
        public async Task<IActionResult> GetNahveTasvie(string dbname)
        {
            var data = await _repo.GetNahveTasvie(dbname);
            return Ok(data);
        }
    }
}
