import accessibilityConfigJson from "../accessibility.config.json";

//region Public configuration types

/**
 * Browser engines supported by the Level 2 Playwright scanner.
 */
export type AccessibilityBrowserName = "chromium" | "firefox" | "webkit";

/**
 * Browser configuration for one Level 2 Playwright scan pass.
 */
export interface AccessibilityBrowser {
    /**
     * Stable browser label used in combined report scan labels.
     */
    label: string;

    /**
     * Playwright browser engine to launch.
     */
    name: AccessibilityBrowserName;

    /**
     * Optional Playwright browser channel, for example "msedge" for Microsoft Edge.
     */
    channel?: string;
}

/**
 * IBM accessibility-checker result levels supported by the project scan policy.
 */
export type AccessibilityResultLevel =
    | "violation"
    | "potentialviolation"
    | "recommendation"
    | "potentialrecommendation"
    | "manual"
    | "pass"
    | "ignored";

/**
 * Shared accessibility scan settings.
 */
export interface ScanSettings {
    /**
     * Base URL for the locally running Blazor application.
     */
    baseUrl: string;

    /**
     * Relative folder where committed combined accessibility reports are written.
     */
    reportFolder: string;

    /**
     * IBM result levels that fail the scan.
     */
    failLevels: AccessibilityResultLevel[];

    /**
     * IBM result levels that remain visible in generated reports.
     */
    reportLevels: AccessibilityResultLevel[];

    /**
     * Browsers used by the Level 2 Playwright scanner.
     */
    browsers: AccessibilityBrowser[];
}

/**
 * A page or workflow state that should be scanned by the accessibility tooling.
 */
export interface AccessibilityRoute {
    /**
     * Stable report label used in output filenames and scan summaries.
     */
    label: string;

    /**
     * Application-relative route path, for example "/" or "/counter".
     */
    path: string;

    /**
     * Optional Playwright-only actions to run before the Level 2 accessibility scan.
     */
    actions?: AccessibilityRouteAction[];
}

/**
 * A small Playwright action that moves a route into the state that should be scanned.
 */
export interface AccessibilityRouteAction {
    /**
     * Action kind supported by the Level 2 Playwright scanner.
     */
    type: "click";

    /**
     * Accessible role used to find the target element.
     */
    role: "button" | "link";

    /**
     * Accessible name used to find the target element.
     */
    name: string;

    /**
     * Stable report label suffix for the post-action scan.
     */
    scanLabel: string;
}

//endregion

//region JSON configuration shape

/**
 * Browser configuration as it appears in accessibility.config.json.
 */
interface ConfiguredAccessibilityBrowser extends AccessibilityBrowser {
    /**
     * Whether this browser should run in the Level 2 Playwright scanner.
     */
    enabled: boolean;
}

/**
 * Root shape of accessibility.config.json.
 */
interface AccessibilityConfigFile {
    /**
     * Base URL for the locally running Blazor application.
     */
    baseUrl: string;

    /**
     * Relative folder where committed combined accessibility reports are written.
     */
    reportFolder: string;

    /**
     * Browser entries available to the Level 2 Playwright scanner.
     */
    browsers: ConfiguredAccessibilityBrowser[];

    /**
     * Routes scanned by both accessibility layers.
     */
    routes: AccessibilityRoute[];
}

//endregion

//region Loaded configuration

const accessibilityConfig = accessibilityConfigJson as AccessibilityConfigFile;

/**
 * Project accessibility scan settings shared by Level 1 and Level 2 scans.
 */
export const scanSettings: ScanSettings = createScanSettings();

/**
 * Routes scanned by both accessibility levels.
 */
export const accessibilityRoutes: AccessibilityRoute[] = createAccessibilityRoutes();

//endregion

//region Configuration mapping

function createScanSettings(): ScanSettings {
    return {
        baseUrl: process.env.KHDEMO_ACCESSIBILITY_BASE_URL ?? accessibilityConfig.baseUrl,
        reportFolder: accessibilityConfig.reportFolder,
        failLevels: ["violation"],
        reportLevels: ["violation", "potentialviolation"],
        browsers: accessibilityConfig.browsers
            .filter(browser => browser.enabled)
            .map(toAccessibilityBrowser)
    };
}

function createAccessibilityRoutes(): AccessibilityRoute[] {
    return accessibilityConfig.routes;
}

function toAccessibilityBrowser(browser: ConfiguredAccessibilityBrowser): AccessibilityBrowser {
    return {
        label: browser.label,
        name: browser.name,
        ...(browser.channel === undefined ? {} : { channel: browser.channel })
    };
}

//endregion