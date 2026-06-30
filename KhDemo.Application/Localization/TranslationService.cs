namespace KhDemo.Application.Localization
{
    public sealed class TranslationService(ITranslationResolutionPolicy resolutionPolicy) : ITranslationService
    {
        public Task<string> TranslateAsync(string key, string culture, CancellationToken cancellationToken = default)
        {
            return resolutionPolicy.ResolveAsync(key, culture, cancellationToken);
        }
    }
}