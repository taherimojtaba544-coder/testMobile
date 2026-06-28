namespace Dapper.WebApi.Models
{
    public class ProductsWithFi
    {
        public int Id { get; set; }
        public string ProductCode { get; set; }
        public string ProductName { get; set; }

        public float Ratio { get; set; }
        public float TaxOnValueAdded { get; set; }
        public string UnitName { get; set; }
        public string UnitValue { get; set; }
        public int EnableProduct { get; set; }
        public float Remaining { get; set; }
        public int CodeTabaghe { get; set; }
        public Int64 BasePrice { get; set; }
        public Int64 MinPrice { get; set; }
        public Int64 MaxPrice { get; set; }
        public float Vazn { get; set; }
        public Int64 UserPrice { get; set; }
        public string? ImageUrl { get; set; }
        public string Code_category { get; set; }

    }
}
