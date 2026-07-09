using Microsoft.Extensions.Options;


namespace KhDemo.Web.Localization;

public static class LocalizationApplicationBuilderExtensions
{
    public static IApplicationBuilder UseKhDemoRequestLocalization(this IApplicationBuilder app)
    {
        RequestLocalizationOptions localizationOptions = app.ApplicationServices.GetRequiredService<IOptions<RequestLocalizationOptions>>()
                                                            .Value;

        app.UseRequestLocalization(localizationOptions);

        return app;
    }
}
