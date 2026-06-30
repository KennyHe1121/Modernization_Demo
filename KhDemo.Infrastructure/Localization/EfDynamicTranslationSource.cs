using KhDemo.Application.Localization;
using KhDemo.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;


namespace KhDemo.Infrastructure.Localization
{
    public sealed class EfDynamicTranslationSource(KhDemoDbContext dbContext) : IDynamicTranslationSource
    {
        public async Task<string?> FindAsync(string key, string culture, CancellationToken cancellationToken = default)
        {
            return await dbContext.LocalizedTexts.AsNoTracking()
                                  .Where(localizedText => localizedText.Key == key && localizedText.Culture == culture)
                                  .Select(localizedText => localizedText.Value)
                                  .SingleOrDefaultAsync(cancellationToken);
        }
    }
}