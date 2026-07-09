using KhDemo.Application;
using KhDemo.Infrastructure;
using KhDemo.Web;
using KhDemo.Web.Components;
using KhDemo.Web.Infrastructure;
using KhDemo.Web.Localization;


WebApplicationBuilder builder = WebApplication.CreateBuilder(args);

// Register project layers from inside to outside.
// Program.cs should describe composition only; feature-specific registrations stay in each layer.
builder.Services.AddApplication()
       .AddInfrastructure(builder.Configuration)
       .AddWeb();

// OpenID Connect authentication will be configured here when provider details are available.

WebApplication app = builder.Build();

// Development-only database bootstrap for the POC seed data.
// Production should use an explicit migration/deployment path instead of EnsureCreated.
await app.InitializeDevelopmentDatabaseAsync();

// Configure the HTTP request pipeline.
// HSTS is applied only outside Development because local HTTPS certificates are environment-specific.
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

// Resolve the request culture before rendering Razor components.
// The localization extension owns provider order: culture cookie, browser language, then default English.
app.UseKhDemoRequestLocalization();

// Keep transport/security middleware explicit in the startup flow.
app.UseHttpsRedirection();
app.UseAntiforgery();

// Map feature endpoints before the Blazor host.
// /culture writes the ASP.NET Core culture cookie and redirects back to a safe local URL.
app.MapCultureEndpoints();

// Serve framework/static assets and host the interactive Blazor application.
app.MapStaticAssets();
app.MapRazorComponents<App>()
   .AddInteractiveServerRenderMode();

app.Run();
