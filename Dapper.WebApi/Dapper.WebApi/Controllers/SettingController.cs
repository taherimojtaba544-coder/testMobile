using Dapper.WebApi.Data;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SettingController : ControllerBase
    {
        private readonly ISettingService _repo;
        public SettingController(ISettingService repo)
        {
            _repo = repo;
        }

        [HttpGet("getDafater")]
        public async Task<IActionResult> getDafater(string dbName)
        {
            var data=await this._repo.GetDafaters(dbName);
            return Ok(data);
        }

        [HttpGet("getMenus")]
        public async Task<IActionResult> getMenus(string dbName,string user)
        {
            var data=await this._repo.GetMenus(dbName, user);
            return Ok(data);
        }
        [HttpGet("getSettingVersions")]
        public async Task<IActionResult> GetSettingVersions(string dbName)
        {
            var data = await this._repo.GetSettingVersions(dbName);
            return Ok(data);
        }
        [HttpGet("getTitleVersion")]
        public async Task<IActionResult> GetTitle(string dbName)
        {
            var data = await this._repo.GetTitle(dbName);
            return Ok(data);
        }
    }
}
