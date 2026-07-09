using KhDemo.Application.Localization;
using KhDemo.Web.Localization;


namespace KhDemo.Web;

public static class DependencyInjection
{
    public static IServiceCollection AddWeb(this IServiceCollection services)
    {
        services.AddRazorComponents()
                .AddInteractiveServerComponents();

        services.AddKhDemoLocalization();

        services.AddSingleton<IStaticTranslationSource, ResxTranslationSource>();

        return services;
    }
}
