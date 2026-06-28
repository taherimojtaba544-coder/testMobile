using Dapper.WebApi.Models;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Data
{
    [Route("api/[controller]")]
    [ApiController]
    public class LocationController : ControllerBase
    {
        private readonly ILocationService _repo;

        public LocationController(ILocationService repo)
        {
            _repo = repo;
        }
        [HttpPost("insertLocation")]
        public async Task<IActionResult> InsertLocation(string dbName,Location location)
        {
            int sh= await _repo.Insertlocation(dbName, location);
            return Ok(sh);
        }

    }
}
