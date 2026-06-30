namespace KhDemo.Infrastructure.Persistence;

public static class KhDemoDbInitializer
{
    public static async Task InitializeAsync(KhDemoDbContext dbContext, CancellationToken cancellationToken = default)
    {
        await dbContext.Database.EnsureCreatedAsync(cancellationToken);
    }
}