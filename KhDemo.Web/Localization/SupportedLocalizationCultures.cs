using System.Globalization;


namespace KhDemo.Web.Localization;

internal static class SupportedLocalizationCultures
{
    public const string DefaultCulture = "en";

    private static readonly string[] s_cultureCodes =
    [
        "en",
        "fr",
        "zh"
    ];

    public static bool Contains(string? culture) => culture is "en" or "fr" or "zh";

    public static CultureInfo[] CreateCultures() => [.. s_cultureCodes.Select(static code => new CultureInfo(code))];
}
