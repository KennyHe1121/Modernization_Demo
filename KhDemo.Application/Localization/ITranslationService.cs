namespace KhDemo.Application.Localization
{
    public interface ITranslationService
    {
        Task<string> TranslateAsync(string key, string culture, CancellationToken cancellationToken = default);
    }
}