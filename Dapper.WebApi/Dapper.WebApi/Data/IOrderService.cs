using Dapper.WebApi.Models;
using Dapper.WebApi.Models.BasicInfo;

namespace Dapper.WebApi.Data
{
    public interface IOrderService
    {
        public Task<int> InsertOrderHead(string dbname,OrderHead orderHead);
        public Task<int> InsertOrderDet(string dbname, List<OrderDet> orderDet);

        public Task<int> InsertNewCustomer(string dbname, List<Customers> customer);

        public Task<List<OrdersNumber>> GetLastStateOfOrdersByNum(string dbname,List<int> Num_a);
        public Task<List<OrderWithLastState>> ReportOrders(string dbname,string FromDate,string ToDate, string karbar);
        public Task<int> ResendableOrder(string dbname, int Num_a, string code_tafzili, string code_bazaryab);

        public Task<IReadOnlyList<ListVisitor>> GetListVisitor(string dbname, string karbar);

        public Task<IReadOnlyList<NotOrderingReasons>>GetReasonsNotOrdering(string dbname);

        public Task<int> InsertNotOrdering(string dbname, string customerCode, string customerName
           , string reason,string lat,string lon,string karbar);

       public Task<IReadOnlyList<NahveTasvie>> GetNahveTasvie(string dbname);
    }
}
