namespace KhDemo.Application.Localization
{
    public interface IStaticTranslationSource
    {
        Task<string?> FindAsync(string key, string culture, CancellationToken cancellationToken = default);
    }
}