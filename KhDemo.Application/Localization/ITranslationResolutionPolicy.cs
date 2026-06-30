namespace KhDemo.Application.Localization
{
    public interface ITranslationResolutionPolicy
    {
        Task<string> ResolveAsync(string key, string culture, CancellationToken cancellationToken = default);
    }
}