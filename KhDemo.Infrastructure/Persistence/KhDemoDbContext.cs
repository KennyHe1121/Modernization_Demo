using KhDemo.Domain.Localization;
using Microsoft.EntityFrameworkCore;

namespace KhDemo.Infrastructure.Persistence;

public sealed class KhDemoDbContext(DbContextOptions<KhDemoDbContext> options) : DbContext(options)
{
    public DbSet<LocalizedText> LocalizedTexts => Set<LocalizedText>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<LocalizedText>(entity =>
        {
            entity.ToTable("LocalizedTexts");

            entity.HasKey(localizedText => localizedText.Id);

            entity.Property(localizedText => localizedText.Key)
                .HasMaxLength(200)
                .IsRequired();

            entity.Property(localizedText => localizedText.Culture)
                .HasMaxLength(10)
                .IsRequired();

            entity.Property(localizedText => localizedText.Value)
                .HasMaxLength(2000)
                .IsRequired();

            entity.HasIndex(localizedText => new
            {
                localizedText.Key,
                localizedText.Culture
            })
                .IsUnique();

            entity.HasData(
                new { Id = 1, Key = "Counter", Culture = "en", Value = "Counter" },
                new { Id = 2, Key = "Counter", Culture = "fr", Value = "Compteur" },
                new { Id = 3, Key = "Counter", Culture = "zh", Value = "计数器" },
                new { Id = 4, Key = "CurrentCount", Culture = "en", Value = "Current count" },
                new { Id = 5, Key = "CurrentCount", Culture = "fr", Value = "Nombre actuel" },
                new { Id = 6, Key = "CurrentCount", Culture = "zh", Value = "当前计数" });
        });
    }
}