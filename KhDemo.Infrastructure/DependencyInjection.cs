using KhDemo.Application.Localization;
using KhDemo.Infrastructure.Localization;
using KhDemo.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;


namespace KhDemo.Infrastructure
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
        {
            string connectionString =
                configuration.GetConnectionString("KhDemoDatabase") ?? throw new InvalidOperationException("Connection string 'KhDemoDatabase' was not found.");

            services.AddDbContext<KhDemoDbContext>(options => options.UseSqlServer(connectionString));

            services.AddMemoryCache();

            services.AddSingleton<ITranslationCache, MemoryTranslationCache>();

            services.AddScoped<IDynamicTranslationSource, EfDynamicTranslationSource>();

            return services;
        }
    }
}