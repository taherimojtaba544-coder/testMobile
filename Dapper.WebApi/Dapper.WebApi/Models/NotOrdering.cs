namespace Dapper.WebApi.Models
{
    public class NotOrdering
    {
        public int Id { get; set; } 
        public string CustomerCode { get; set; }
        public string CustomerName { get; set; }
        public string Reason { get; set; }
        public string InsertDate { get; set; }
        public string lat { get; set; }
        public string lon { get; set; }
        public string VisitorCode { get; set; }

    }
}
