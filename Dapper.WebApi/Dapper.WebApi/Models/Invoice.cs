namespace Dapper.WebApi.Models
{
    public class Invoice
    {
        public Int64 Radif { get; set; }
        public string? DateSanad { get; set; }
        public string? ShomareSanad { get; set; }
        public string? Sharh { get; set; }
        public Int64 Bed { get; set; }
        public Int64 Bes { get; set; }
        public Int64 Mande { get; set; }
        public Int64 Mab { get; set; }
        public string? Vaz { get; set; }
        public string? code_type { get; set; }
        public string? noe_sanad { get; set; }
    }
}
