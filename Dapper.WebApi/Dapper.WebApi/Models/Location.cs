namespace Dapper.WebApi.Models
{
    public class Location
    {
        public string lat { get; set; }
        public string lon { get; set; }
        public string dateTime { get; set; }
        public string recordType { get; set; } //insert location in background or in app
        public string persianDate { get; set; }
        public string codeKarbar { get; set; }
    }
}
