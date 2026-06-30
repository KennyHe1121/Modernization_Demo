namespace KhDemo.Application.Localization
{
    public sealed record TranslationCacheEntry(bool Exists,
                                               string? Value);
}