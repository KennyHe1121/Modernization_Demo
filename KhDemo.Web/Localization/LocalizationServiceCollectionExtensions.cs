using System.Globalization;
using Microsoft.AspNetCore.Localization;


namespace KhDemo.Web.Localization;

public static class LocalizationServiceCollectionExtensions
{
    public static IServiceCollection AddKhDemoLocalization(this IServiceCollection services)
    {
        CultureInfo[] supportedCultures = SupportedLocalizationCultures.CreateCultures();

        services.AddLocalization();

        services.Configure<RequestLocalizationOptions>(options =>
                                                       {
                                                           options.DefaultRequestCulture = new RequestCulture(SupportedLocalizationCultures.DefaultCulture);
                                                           options.SupportedCultures = supportedCultures;
                                                           options.SupportedUICultures = supportedCultures;

                                                           // Future provider order:
                                                           // 1. Explicit user selection persisted to user profile after OpenID is available.
                                                           // 2. Culture cookie.
                                                           // 3. Browser language.
                                                           // 4. Default system language.
                                                           options.RequestCultureProviders =
                                                           [
                                                               new CookieRequestCultureProvider(),
                                                               new AcceptLanguageHeaderRequestCultureProvider()
                                                           ];
                                                       });

        return services;
    }
}
