using Dapper.WebApi.Models;

namespace Dapper.WebApi.Data
{
    public interface IInvoiceRepository
    {
        public Task<IReadOnlyList<MandeHesab>> GetMandeHesab(string dbName, string userCode);
        public Task<IReadOnlyList<MandeHesab>> GetMandeHesaOneCustomer(string dbName, string CodeTafzili);
        public Task<IReadOnlyList<Invoice>> GetInvoice(string dbName, string CodeTafzili);
        Task<IReadOnlyList<Customers>> GetCustomers(string dbName, string userCode);
        public Task<IReadOnlyList<Customers>> GetCustomersTour(string dbName, string userCode,string date);
        Task<IReadOnlyList<CustomerGroup>> GetCustomerGroup(string dbName);
        Task<IEnumerable<MandeSenni>> MandeSenni(string dbName,string date);
    }
}
