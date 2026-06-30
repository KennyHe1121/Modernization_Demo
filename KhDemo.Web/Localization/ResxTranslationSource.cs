using KhDemo.Application.Localization;
using System.Globalization;
using System.Resources;


namespace KhDemo.Web.Localization
{
    public sealed class ResxTranslationSource : IStaticTranslationSource
    {
        private readonly ResourceManager _resourceManager = new ResourceManager("KhDemo.Web.Resources.StaticText", typeof(ResxTranslationSource).Assembly);

        public Task<string?> FindAsync(string key, string culture, CancellationToken cancellationToken = default)
        {
            cancellationToken.ThrowIfCancellationRequested();

            try
            {
                string? value = _resourceManager.GetString(key, CultureInfo.GetCultureInfo(culture));

                return Task.FromResult(value);
            }
            catch (MissingManifestResourceException)
            {
                return Task.FromResult<string?>(null);
            }
            catch (CultureNotFoundException)
            {
                return Task.FromResult<string?>(null);
            }
        }
    }
}