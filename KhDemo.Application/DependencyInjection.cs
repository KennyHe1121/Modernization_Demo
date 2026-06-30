using KhDemo.Application.Localization;
using Microsoft.Extensions.DependencyInjection;


namespace KhDemo.Application
{
    public static class DependencyInjection
    {
        public static IServiceCollection AddApplication(this IServiceCollection services)
        {
            services.AddScoped<ITranslationResolutionPolicy, CurrentPocTranslationResolutionPolicy>();

            services.AddScoped<ITranslationService, TranslationService>();

            return services;
        }
    }
}