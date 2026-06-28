using System.ComponentModel.DataAnnotations.Schema;

namespace Dapper.WebApi.Models
{
    public class OrderHead
    {
        [Column("num_a")]
        public int Shomare { get; set; }
        [Column("date_insert")]
        public string DateInsert { get; set; }
        [Column("code_tafzili")]
        public string CodeTafzil { get; set; }
        [Column("price_Total_khales")]
        public Int64 PriceTotal { get; set; }


        public string latOrder { get; set; }
        public string lonOrder { get; set; }
        public string Sharh { get; set; }

    
        public int Codekarbar { get; set; }
        public string OrderingName { get; set; }
        public int codeNahvet { get; set; }

    }
}
