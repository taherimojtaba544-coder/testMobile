using Microsoft.AspNetCore.Mvc;

namespace Dapper.WebApi.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class DownloadController : Controller
    {
      
       
        private readonly string _filePath = @"E:\Drive E\New folder\sina.apk"; // مسیر فایل APK
        [HttpGet]
        public IActionResult Get()
        {
            if (System.IO.File.Exists(_filePath))
            {
                var fileStream = new FileStream(_filePath, FileMode.Open, FileAccess.Read);
                return File(fileStream, "application/vnd.android.package-archive", Path.GetFileName(_filePath));
                
            }
            else
            {
                return NotFound();
            }
        }
    }
}
