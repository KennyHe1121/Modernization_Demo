namespace KhDemo.Application.Localization
{
    /// <summary>
    ///     Temporary POC policy.
    ///     Assumption: static resource and database translation keys do not conflict.
    ///     Current lookup order: cache, static resource, database, key fallback.
    ///     Replace this policy when source precedence and override behavior are finalized.
    /// </summary>
    public sealed class CurrentPocTranslationResolutionPolicy(ITranslationCache translationCache,
                                                              IStaticTranslationSource staticTranslationSource,
                                                              IDynamicTranslationSource dynamicTranslationSource) : ITranslationResolutionPolicy
    {
        public async Task<string> ResolveAsync(string key, string culture, CancellationToken cancellationToken = default)
        {
            TranslationCacheEntry? cachedEntry = await translationCache.GetAsync(key, culture, cancellationToken);

            if (cachedEntry is not null)
            {
                return cachedEntry.Exists ? cachedEntry.Value ?? key : key;
            }

            string? value = await staticTranslationSource.FindAsync(key, culture, cancellationToken);

            value ??= await dynamicTranslationSource.FindAsync(key, culture, cancellationToken);

            await translationCache.SetAsync(key,
                                            culture,
                                            new TranslationCacheEntry(value is not null, value),
                                            cancellationToken);

            return value ?? key;
        }
    }
}