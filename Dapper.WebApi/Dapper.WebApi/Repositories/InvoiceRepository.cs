using Dapper.WebApi.Common;
using Dapper.WebApi.Data;
using Dapper.WebApi.Models;
using System.Data.SqlClient;

namespace Dapper.WebApi.Repositories
{
    public class InvoiceRepository: IInvoiceRepository
    {
        DapperUtility _dapperUtility;
        public InvoiceRepository(DapperUtility dapperUtility)
        {
            _dapperUtility = dapperUtility;
        }

        public async Task<IReadOnlyList<MandeHesab>> GetMandeHesab(string dbName,string userCode)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);

            //var sql = "SELECT * from Tablet_Dashboard_MandeHesab "+
            //           " where VisitorCode=case when  @VisitorCode in "+
            //           " (select code_rm from pakhsh_ran_moz where noe=3 ) "+
            //           " then @VisitorCode else VisitorCode end ";
            var sql = " exec Tablet_Dashboard_GetMandeHesab @code_karbar";
            var values = new { code_karbar = userCode };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<MandeHesab>(sql, values);
                return result.ToList();
            }
        }
        public async Task<IReadOnlyList<MandeHesab>> GetMandeHesaOneCustomer(string dbName, string CodeTafzili)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "select * from [dbo].[Tablet_Dashboard_MandeHesab] where CodeTafzil=@Code";
            var values = new { Code = CodeTafzili };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<MandeHesab>(sql, values);
                return result.ToList();
            }
        }
    
        public async Task<IReadOnlyList<Invoice>> GetInvoice(string dbName, string CodeTafzili)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_GetInvoices @CodeTafzil  ";
            var values = new { codetafzil = CodeTafzili };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<Invoice>(sql, values);
                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<Customers>> GetCustomers(string dbName,string userCode)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            //var sql = "select * from [dbo].[Tablet_Dashboard_Customers]  "+
            //    " where VisitorCode=case when  @VisitorCode in "+
            //    " (select code_rm from pakhsh_ran_moz where noe=3 ) then @VisitorCode else VisitorCode end ";
            var sql = " exec Tablet_Dashboard_GetCustomer @code_karbar";
            var values = new { code_karbar = userCode };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<Customers>(sql, values);
                return result.ToList();
            }
        }

        public async Task<IEnumerable<MandeSenni>> MandeSenni(string dbName, string date)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec [Tablet_Dashboard_MandeSenni] @toDate  ";
            var values = new { toDate = date };
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<MandeSenni>(sql, values);
                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<CustomerGroup>> GetCustomerGroup(string dbName)
        {
            string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "select CodeTabaghe,NoeTafzil as NameTabaghe from Joziyat where noe=1 and Is_Customer=1 ";
           
            using (var connection = new SqlConnection(conStr))
            {
                connection.Open();
                var result = await connection.QueryAsync<CustomerGroup>(sql);
                return result.ToList();
            }
        }

        public async Task<IReadOnlyList<Customers>> GetCustomersTour(string dbName, string userCode, string date)
        {
           
                string conStr = _dapperUtility.CreateConnectionString(dbName);
            var sql = "exec Tablet_Dashboard_CustomerTour @userCode,@date";
                var values = new { userCode = userCode ,date=date};
                using (var connection = new SqlConnection(conStr))
                {
                    connection.Open();
                    var result = await connection.QueryAsync<Customers>(sql, values);
                    return result.ToList();
                }
         
        }
    }
}
