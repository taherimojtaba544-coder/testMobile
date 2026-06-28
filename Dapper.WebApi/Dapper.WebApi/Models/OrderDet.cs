namespace Dapper.WebApi.Models
{
    public class OrderDet
    {
        public int Shomare { get; set; }
        public int ShomareInServer { get; set; }
        public string ProductCode { get; set; }
        public Int64 BasePrice { get; set; }
        public Int64 MinPrice { get; set; }
        public Int64 MaxPrice { get; set; }
        public Double Quantity { get; set; }
        public Double Meghdar { get; set; }
        public Int64 Price { get; set; }
        public Int64 Discount { get; set; }
        public Int64 PriceKhales { get; set; }
        public Int64 Avarez { get; set; }
        public Int64 PriceTotal { get; set; }
        public Int64 UserPrice { get;set; }

    }
}
