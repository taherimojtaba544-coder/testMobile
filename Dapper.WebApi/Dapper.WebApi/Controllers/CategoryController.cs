using Dapper.WebApi.Data;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CategoryController : ControllerBase
    {
        private readonly ICategoryRepository _repo;
        public CategoryController(ICategoryRepository repo)
        {
            _repo = repo;
        }
        [HttpGet("getAll")]
        public async Task<IActionResult> GetAllCategory(string dbname)
        {
            var data = await _repo.GetAll(dbname);
            return Ok(data);
        }


    }
}
