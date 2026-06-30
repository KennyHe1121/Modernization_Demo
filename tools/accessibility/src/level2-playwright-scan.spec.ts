import { expect, test, type AriaRole, type Page as PlaywrightPage, type TestInfo } from "@playwright/test";
import { close, getCompliance, stringifyResults } from "accessibility-checker";
import { accessibilityRoutes, type AccessibilityRouteAction } from "./accessibility-config";
import {
    createScanFailure,
    getPotentialViolationCount,
    getViolationCount,
    printScanSummary,
    type ScanFailure
} from "./accessibility-report";
import { createIBMPlaywrightPage } from "./ibm-playwright-page";

//region Playwright report attachments

/**
 * Playwright report attachment for a completed IBM accessibility scan.
 */
interface ScanAttachment {
    /**
     * Stable scan label used in reports and console output.
     */
    label: string;

    /**
     * Number of confirmed violations found by IBM accessibility-checker.
     */
    violationCount: number;

    /**
     * Number of potential violations found by IBM accessibility-checker.
     */
    potentialViolationCount: number;

    /**
     * Full IBM accessibility-checker report, including violation and potential violation results.
     */
    report: unknown;
}

//endregion

//region Scan helpers

/**
 * Runs IBM accessibility-checker against the current Playwright page state.
 */
async function scanPage(
    page: PlaywrightPage,
    label: string,
    testInfo: TestInfo
): Promise<ScanFailure | undefined> {
    const result = await getCompliance(createIBMPlaywrightPage(page), label);
    const attachment: ScanAttachment = {
        label,
        violationCount: getViolationCount(result.report),
        potentialViolationCount: getPotentialViolationCount(result.report),
        report: result.report
    };
    const failure = createScanFailure(label, result.report);

    await testInfo.attach(`${label}.json`, {
        body: JSON.stringify(attachment, null, 2),
        contentType: "application/json"
    });

    printScanSummary(`Level 2 ${label}`, result.report);

    if (failure !== undefined) {
        console.error(stringifyResults(failure.report));
    }

    return failure;
}

/**
 * Runs a configured Playwright action before scanning the resulting page state.
 */
async function runRouteAction(page: PlaywrightPage, action: AccessibilityRouteAction): Promise<void> {
    if (action.type === "click") {
        await page.getByRole(action.role as AriaRole, { name: action.name }).click();
        return;
    }

    throw new Error(`Unsupported accessibility route action: ${action.type}`);
}

//endregion

//region Tests

test.describe("Level 2 IBM accessibility scans", () => {
    test.afterAll(async () => {
        await close();
    });

    for (const route of accessibilityRoutes) {
        test(`scan ${route.label}`, async ({ page }, testInfo) => {
            const failures: ScanFailure[] = [];

            await page.goto(route.path);

            const routeFailure = await scanPage(page, `level2-${route.label}`, testInfo);

            if (routeFailure !== undefined) {
                failures.push(routeFailure);
            }

            for (const action of route.actions ?? []) {
                await runRouteAction(page, action);

                const actionFailure = await scanPage(page, `level2-${action.scanLabel}`, testInfo);

                if (actionFailure !== undefined) {
                    failures.push(actionFailure);
                }
            }

            expect(
                failures.map(failure => ({
                    label: failure.label,
                    violations: failure.violationCount,
                    potentialViolations: failure.potentialViolationCount
                })),
                `${route.label} should not have confirmed accessibility violations`
            ).toEqual([]);
        });
    }
});

//endregion