namespace KhDemo.Application.Localization
{
    public interface ITranslationCache
    {
        Task<TranslationCacheEntry?> GetAsync(string key, string culture, CancellationToken cancellationToken = default);

        Task SetAsync(string key, string culture, TranslationCacheEntry entry, CancellationToken cancellationToken = default);
    }
}