using KhDemo.Application.Localization;
using Microsoft.Extensions.Caching.Memory;


namespace KhDemo.Infrastructure.Localization
{
    public sealed class MemoryTranslationCache(IMemoryCache memoryCache) : ITranslationCache
    {
        public Task<TranslationCacheEntry?> GetAsync(string key, string culture, CancellationToken cancellationToken = default)
        {
            cancellationToken.ThrowIfCancellationRequested();

            string cacheKey = CreateCacheKey(key, culture);

            memoryCache.TryGetValue(cacheKey, out TranslationCacheEntry? entry);

            return Task.FromResult(entry);
        }

        public Task SetAsync(string key, string culture, TranslationCacheEntry entry, CancellationToken cancellationToken = default)
        {
            cancellationToken.ThrowIfCancellationRequested();

            string cacheKey = CreateCacheKey(key, culture);

            // Temporary POC behavior: no expiration.
            // Add TTL after cache synchronization policy is finalized.
            memoryCache.Set(cacheKey, entry);

            return Task.CompletedTask;
        }

        private static string CreateCacheKey(string key, string culture)
        {
            return $"translation:{culture}:{key}";
        }
    }
}