namespace KhDemo.Application.Localization
{
    public interface IDynamicTranslationSource
    {
        Task<string?> FindAsync(string key, string culture, CancellationToken cancellationToken = default);
    }
}