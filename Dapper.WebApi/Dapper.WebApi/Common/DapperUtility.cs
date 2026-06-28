using System.Data.SqlClient;

namespace Dapper.WebApi.Common
{
    public class DapperUtility
    {
        private IConfiguration _configuration;
        public DapperUtility(IConfiguration configuration)
        {
            _configuration = configuration;
        }
        public SqlConnection GetDefaultConnection()
        {
            return new SqlConnection(_configuration.GetConnectionString("DefaultConnection"));
        }

        public  string CreateConnectionString(string databaseName )
        {

            //لوکال
            string server = "192.168.3.33";
          //  string server = "10.1.19.2";
            //   string server = "192.168.111.240";
            // string server = "192.168.43.70";


            //چمنی فرامرز
            //   string server = "192.168.99.100";

            //جمنی -سیدرضی
            //  string server = "192.168.100.100";

            // نارملا
            //   string server = "172.26.10.4";

            //کارخانه نارملا
            //  string server = "192.168.20.5";


            //به صبا 
            //   string server = "192.168.17.100";

            //فلاح
            //  string server = "192.168.3.155";
            //پیشگامان
            // string server = "192.168.7.50";

            SqlConnectionStringBuilder builder = new SqlConnectionStringBuilder();
            builder.DataSource = server;
            builder.InitialCatalog = databaseName;
            builder.UserID = "connection";
            builder.Password = "connection";
            builder.TrustServerCertificate = true;
            builder.Encrypt = false;

            return builder.ToString();
        }
    }
}
