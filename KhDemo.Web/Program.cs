using KhDemo.Application;
using KhDemo.Application.Localization;
using KhDemo.Infrastructure;
using KhDemo.Infrastructure.Persistence;
using KhDemo.Web.Components;
using KhDemo.Web.Localization;
using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;
using System.Globalization;


WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

CultureInfo[] supportedCultures = [new CultureInfo("en"), new CultureInfo("fr"), new CultureInfo("zh")];

// Add services to the container.
builder.Services.AddLocalization();

builder.Services.Configure<RequestLocalizationOptions>(options =>
                                                       {
                                                           options.DefaultRequestCulture = new RequestCulture("en");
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

builder.Services.AddRazorComponents().AddInteractiveServerComponents();

builder.Services.AddApplication().AddInfrastructure(builder.Configuration);

builder.Services.AddSingleton<IStaticTranslationSource, ResxTranslationSource>();

// OpenID Connect authentication will be configured here when provider details are available.

WebApplication app = builder.Build();

await InitializeDatabaseAsync(app);

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

RequestLocalizationOptions localizationOptions = app.Services.GetRequiredService<IOptions<RequestLocalizationOptions>>().Value;

app.UseRequestLocalization(localizationOptions);

app.UseHttpsRedirection();

app.UseAntiforgery();

app.MapPost("/culture",
            ([FromForm] CultureRequest request, HttpContext httpContext) =>
            {
                string culture = request.Culture is "en" or "fr" or "zh" ? request.Culture : "en";

                string cookieValue = CookieRequestCultureProvider.MakeCookieValue(new RequestCulture(culture));

                httpContext.Response.Cookies.Append(CookieRequestCultureProvider.DefaultCookieName,
                                                    cookieValue,
                                                    new CookieOptions
                                                    {
                                                        Expires = DateTimeOffset.UtcNow.AddYears(1),
                                                        HttpOnly = true,
                                                        Secure = true,
                                                        IsEssential = true,
                                                        SameSite = SameSiteMode.Lax,
                                                        Path = "/"
                                                    });

                return Results.LocalRedirect(NormalizeReturnUrl(request.ReturnUrl));
            });

app.MapStaticAssets();
app.MapRazorComponents<App>().AddInteractiveServerRenderMode();

app.Run();

return;

static async Task InitializeDatabaseAsync(WebApplication app)
{
    if (!app.Environment.IsDevelopment())
    {
        return;
    }

    await using AsyncServiceScope scope = app.Services.CreateAsyncScope();
    KhDemoDbContext dbContext = scope.ServiceProvider.GetRequiredService<KhDemoDbContext>();

    await KhDemoDbInitializer.InitializeAsync(dbContext);
}

static string NormalizeReturnUrl(string? returnUrl)
{
    if (string.IsNullOrWhiteSpace(returnUrl)
        || !returnUrl.StartsWith('/')
        || returnUrl.StartsWith("//")
        || returnUrl.StartsWith("/culture", StringComparison.OrdinalIgnoreCase))
    {
        return "/counter";
    }

    return returnUrl;
}

internal sealed record CultureRequest(string Culture,
                                      string? ReturnUrl);