using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UserController : ControllerBase
    {
        private readonly IUserRepository _repo;
        public UserController(IUserRepository repo)
        {
            _repo=repo;
        }

        [AllowAnonymous]

        [HttpGet("hello")]
        public async Task<IActionResult> hello()
        {

            return Ok("Hello");
        }
      
        [HttpGet("connection")]
        public async Task<IActionResult> connection()
        {
            
            return Ok("Connected");
        }


        [HttpGet("getUser")]
        public async Task<IActionResult> GetUser(int user, string pass)
        {
            var data = await this._repo.GetUser(user,pass);
            return Ok(data);
        }
        [HttpGet("getUserVisitor")]
        public async Task<IActionResult> GetUserVisitor()
        {
            var data = await this._repo.GetUserVisitor();
            return Ok(data);
        }
        [HttpGet("getDatabaseLists")]
        public async Task<IActionResult>GetDatabaseList(int user)
        {
            var data=await this._repo.GetDatabaseLists(user);
            return Ok(data);
        }

        [HttpPut("updateActiveDb")]
        public async Task<IActionResult> UpdateAvtiveDb(DatabaseList dbList)
        {
            var data = await this._repo.UpdateAvtiveDbAsync(dbList);
            return Ok(data);
        }
    }
}
