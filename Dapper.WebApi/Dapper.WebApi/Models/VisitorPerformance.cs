namespace Dapper.WebApi.Models
{
    public class VisitorPerformance
    {
        public string Shomare { get; set; }
        public string VisitorCode { get; set; }
        public string CustomerCode { get; set; }
        public string InsertDate { get; set; }
        public string InsertTime { get; set; }
        public Int64 PriceKol { get; set; }
        public string Reason { get; set; }
        public string CustomerName { get; set; }
        public string VisitorName { get; set; }
        public int CO { get; set; }
        public int CountOrder { get; set; }
        
        public Int64 SumPriceGroup { get; set; }
        public int Radif { get; set; }
    }
}
