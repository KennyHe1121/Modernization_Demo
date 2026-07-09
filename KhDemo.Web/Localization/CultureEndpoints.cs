using Microsoft.AspNetCore.Localization;
using Microsoft.AspNetCore.Mvc;


namespace KhDemo.Web.Localization;

public static class CultureEndpoints
{
    public static IEndpointRouteBuilder MapCultureEndpoints(this IEndpointRouteBuilder endpoints)
    {
        endpoints.MapPost("/culture",
                          ([FromForm] CultureRequest request, HttpContext httpContext) =>
                          {
                              string culture = SupportedLocalizationCultures.Contains(request.Culture)
                                  ? request.Culture
                                  : SupportedLocalizationCultures.DefaultCulture;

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

        return endpoints;
    }

    # region *** Private Section ***

    private static string NormalizeReturnUrl(string? returnUrl)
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

    private sealed record CultureRequest(string Culture,
                                         string? ReturnUrl);

    #endregion
}
