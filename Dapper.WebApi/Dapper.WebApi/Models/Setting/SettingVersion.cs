namespace Dapper.WebApi.Models.Setting
{
    public class SettingVersion
    {
        public int Code { get; set; }
        public string? Version { get; set; }
        public Boolean Required { get; set; }
        public string? FileName { get; set; }
        public string? FileAdress { get; set; }
    }
}
