namespace Dapper.WebApi.Models
{
    public class OrderWithLastState
    {
        public int Num_a { get; set; }
        public int TaeedSarparast { get; set; }
        public int TaeedModirFroosh { get; set; }
        public string Sharh { get; set; }
        public string SharhOrder { get; set; }
        public string OrderDate { get; set; }
        public string CustomerCode { get; set; }
        public string CustomerTitle { get; set; }
        public string VisitorCode { get; set; }
        public string VisitorTitle { get; set; }

        public int InvoiceNumber { get; set; }
        public int ShomareHavale { get; set; }
        
    }
}
