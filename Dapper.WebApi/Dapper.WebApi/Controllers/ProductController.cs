using Dapper.WebApi.Data;
using Dapper.WebApi.Models.Product;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class ProductController : ControllerBase
    {
        private readonly IProductService _repo;
        public ProductController(IProductService repo)
        {
            _repo = repo;
        }

        [HttpGet("getListGheymat")]
        public async Task<IActionResult> GetListGheymat(string dbName, int Id)
        {
            var data = await _repo.GetListGheymat(dbName, Id);
            return Ok(data);
        }

        [HttpGet("getMojodiKala")]
        public async Task<IActionResult> GetMojodiKala(string dbName,string codeStore)
        {
            var data = await _repo.GetMojodiKala(dbName, codeStore);
            return Ok(data);
        }
        [HttpGet("getProductList")]
        public async Task<IActionResult>GetProductList(string dbName)
        {
            var data = await _repo.GetProductList(dbName);
            return Ok(data);
        }
        [HttpGet("getKartex")]
        public async Task<IActionResult> GetKartex(string dbName, string codeProduct, string codeStore)
        {
            var data = await _repo.GetKartex(dbName, codeProduct, codeStore);
            return Ok(data);
        }
        [HttpGet("getProductListWithFi")]
        public async Task<IActionResult> GetProductListWitFi(string dbName,string codeGroup)
        {
          var data = await _repo.GetProductListWithFi(dbName, codeGroup);
            return Ok(data);
        }

        [HttpPost("getProductRemaining")]
        public async Task<IActionResult> GetProductRemaining(string dbName, ProductRemain[] productRemain)
        {
            var data = await _repo.GetProductRemaining(dbName, productRemain);
            return Ok(data);
        }


        [HttpGet("getStores")]
        public async Task<IActionResult> GetStores(string dbName)
        {
            var data = await _repo.GetStores(dbName);
            return Ok(data);
        }
    }
}
