namespace Dapper.WebApi.Models.Setting
{
    public class TitleChangedVersion
    {
        public int Id { get; set; }
        public string Version { get; set; } = string.Empty;
        public string Title { get; set; } = string.Empty;
        public Boolean Required { get; set; }
        public string? FileName { get; set; }
        public string? FileAdress { get; set; }
    }
}
