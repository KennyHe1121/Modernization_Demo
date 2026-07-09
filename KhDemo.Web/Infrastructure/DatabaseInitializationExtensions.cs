using KhDemo.Infrastructure.Persistence;


namespace KhDemo.Web.Infrastructure;

public static class DatabaseInitializationExtensions
{
    public static async Task InitializeDevelopmentDatabaseAsync(this WebApplication app)
    {
        if (!app.Environment.IsDevelopment())
        {
            return;
        }

        await using AsyncServiceScope scope = app.Services.CreateAsyncScope();
        KhDemoDbContext dbContext = scope.ServiceProvider.GetRequiredService<KhDemoDbContext>();

        await KhDemoDbInitializer.InitializeAsync(dbContext);
    }
}
