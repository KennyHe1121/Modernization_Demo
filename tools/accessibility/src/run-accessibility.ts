import {
    chromium,
    firefox,
    webkit,
    type AriaRole,
    type Browser,
    type BrowserType,
    type LaunchOptions,
    type Page as PlaywrightPage
} from "@playwright/test";
import {close, getCompliance} from "accessibility-checker";
import {accessibilityRoutes, scanSettings, type AccessibilityRouteAction} from "./accessibility-config";
import {
    createCombinedAccessibilityReport,
    writeCombinedAccessibilityReport,
    type CombinedScanError,
    type ScanReportInput
} from "./accessibility-report";
import {createIBMPlaywrightPage} from "./ibm-playwright-page";

//region Scan collection types

type ScanLevel = "level1" | "level2";

/**
 * Completed scan collection with any captured scanner errors.
 */
interface ScanCollectionResult {
    /**
     * Completed IBM accessibility scans.
     */
    scans: CompletedScan[];

    /**
     * Scanner errors captured while collecting scans.
     */
    errors: CombinedScanError[];
}

/**
 * Completed IBM accessibility scan collected by the orchestrator.
 */
interface CompletedScan {
    /**
     * Stable scan label used in reports and console output.
     */
    label: string;

    /**
     * Scanning layer that produced the report.
     */
    level: ScanLevel;

    /**
     * Full IBM accessibility-checker report.
     */
    report: ScanReportInput["report"];
}

//endregion

//region Shared helpers

function appendScanCollection(target: ScanCollectionResult, source: ScanCollectionResult): void {
    target.scans.push(...source.scans);
    target.errors.push(...source.errors);
}

function captureError(label: string, level: ScanLevel, error: unknown): CombinedScanError {
    return error instanceof Error
        ? {label, level, message: error.message, stack: error.stack}
        : {label, level, message: String(error)};
}

/**
 * Runs one IBM scan and captures scanner exceptions without aborting the full workflow.
 */
async function captureScan(
    label: string,
    level: ScanLevel,
    scan: () => Promise<ScanReportInput["report"]>
): Promise<ScanCollectionResult> {
    try {
        return {
            scans: [
                {
                    label,
                    level,
                    report: await scan()
                }
            ],
            errors: []
        };
    } catch (error) {
        return {
            scans: [],
            errors: [captureError(label, level, error)]
        };
    }
}

/**
 * Builds an absolute scan URL from the configured local base URL and route path.
 */
function toAbsoluteUrl(path: string): string {
    return new URL(path, scanSettings.baseUrl).toString();
}

//endregion

//region Level 1 URL scans

/**
 * Runs Level 1 IBM accessibility-checker URL scans for all configured routes.
 */
async function scanLevel1(): Promise<ScanCollectionResult> {
    const result: ScanCollectionResult = {scans: [], errors: []};

    for (const route of accessibilityRoutes) {
        const label = `level1-${route.label}`;

        appendScanCollection(
            result,
            await captureScan(
                label,
                "level1",
                async () => (await getCompliance(toAbsoluteUrl(route.path), label)).report
            )
        );
    }

    return result;
}

//endregion

//region Level 2 Playwright scans

/**
 * Runs Level 2 Playwright scans for all configured browsers.
 */
async function scanLevel2(): Promise<ScanCollectionResult> {
    const result: ScanCollectionResult = {scans: [], errors: []};

    for (const browserConfig of scanSettings.browsers) {
        try {
            appendScanCollection(result, await scanBrowserLevel2(browserConfig));
        } catch (error) {
            result.errors.push(captureError(`level2-${browserConfig.label}-browser-launch`, "level2", error));
        }
    }

    return result;
}

/**
 * Runs Level 2 Playwright scans for one configured browser.
 */
async function scanBrowserLevel2(browserConfig: typeof scanSettings.browsers[number]): Promise<ScanCollectionResult> {
    const result: ScanCollectionResult = {scans: [], errors: []};
    const browser = await launchConfiguredBrowser(browserConfig);

    try {
        const page = await browser.newPage();

        for (const route of accessibilityRoutes) {
            const routeLabel = `level2-${browserConfig.label}-${route.label}`;

            try {
                await page.goto(toAbsoluteUrl(route.path));
            } catch (error) {
                result.errors.push(captureError(routeLabel, "level2", error));
                continue;
            }

            appendScanCollection(
                result,
                await captureScan(
                    routeLabel,
                    "level2",
                    async () => (await getCompliance(createIBMPlaywrightPage(page), routeLabel)).report
                )
            );

            for (const action of route.actions ?? []) {
                const actionLabel = `level2-${browserConfig.label}-${action.scanLabel}`;

                try {
                    await runRouteAction(page, action);
                } catch (error) {
                    result.errors.push(captureError(actionLabel, "level2", error));
                    continue;
                }

                appendScanCollection(
                    result,
                    await captureScan(
                        actionLabel,
                        "level2",
                        async () => (await getCompliance(createIBMPlaywrightPage(page), actionLabel)).report
                    )
                );
            }
        }
    } catch (error) {
        result.errors.push(captureError(`level2-${browserConfig.label}-browser`, "level2", error));
    } finally {
        await browser.close();
    }

    return result;
}

async function launchConfiguredBrowser(
    browserConfig: typeof scanSettings.browsers[number]
): Promise<Browser> {
    const browserTypes: Record<typeof browserConfig.name, BrowserType> = {
        chromium,
        firefox,
        webkit
    };
    const launchOptions: LaunchOptions = {};

    if (browserConfig.channel !== undefined) {
        launchOptions.channel = browserConfig.channel;
    }

    return browserTypes[browserConfig.name].launch(launchOptions);
}

/**
 * Runs a configured Playwright action before scanning the resulting page state.
 */
async function runRouteAction(page: PlaywrightPage, action: AccessibilityRouteAction): Promise<void> {
    if (action.type === "click") {
        await page.getByRole(action.role as AriaRole, {name: action.name}).click();
        return;
    }

    throw new Error(`Unsupported accessibility route action: ${action.type}`);
}

//endregion

//region Workflow orchestration

/**
 * Runs both accessibility layers and returns every completed scan and captured scan error.
 */
async function runAllScans(): Promise<ScanCollectionResult> {
    const result: ScanCollectionResult = {scans: [], errors: []};

    appendScanCollection(result, await scanLevel1());

    try {
        appendScanCollection(result, await scanLevel2());
    } catch (error) {
        result.errors.push(captureError("level2-browser-launch", "level2", error));
    }

    return result;
}

/**
 * Runs the complete accessibility workflow and writes one combined timestamped report.
 */
async function main(): Promise<void> {
    try {
        const {scans, errors} = await runAllScans();
        const combinedReport = createCombinedAccessibilityReport(scans, errors);
        const reportPath = await writeCombinedAccessibilityReport(scanSettings.reportFolder, combinedReport);

        console.log(`Accessibility report written to ${reportPath}`);
        console.log(
            `Unique violations: ${combinedReport.summary.uniqueViolations}; ` +
            `unique potential violations: ${combinedReport.summary.uniquePotentialViolations}; ` +
            `scan errors: ${combinedReport.summary.scanErrors}`
        );

        if (combinedReport.summary.uniqueViolations > 0 || combinedReport.summary.scanErrors > 0) {
            process.exitCode = 1;
        }
    } finally {
        await close();
    }
}

//endregion

void main();