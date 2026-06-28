namespace Dapper.WebApi.Models
{
    public class VisitorRoute
    {
        public double lat { get; set; }
        public double lon { get; set; }  
        public string tm { get;set; }
        public int countOrder { get;set;}
        public int countNotOrder { get; set; }
        public int countVisit { get; set; }
        public Int64 sumTotalPrice { get; set; }
        public Int64 avgPriceOrder { get; set; }

    }
}
