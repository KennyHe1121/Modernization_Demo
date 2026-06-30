import {mkdir, writeFile} from "node:fs/promises";
import {join} from "node:path";
import type {AccessibilityResultLevel} from "./accessibility-config";

//region IBM report types

/**
 * DOM and ARIA paths reported for an IBM accessibility-checker result.
 */
export interface AccessibilityResultPath {
    /**
     * DOM XPath for the reported result.
     */
    dom?: string;

    /**
     * ARIA path for the reported result.
     */
    aria?: string;
}

/**
 * IBM accessibility-checker summary counts grouped by result level.
 */
export interface AccessibilitySummaryCounts {
    /**
     * Confirmed accessibility violations.
     */
    violation?: number;

    /**
     * Potential violations that should be reviewed but do not fail this project yet.
     */
    potentialviolation?: number;

    /**
     * Recommendations returned by the checker.
     */
    recommendation?: number;

    /**
     * Potential recommendations returned by the checker.
     */
    potentialrecommendation?: number;

    /**
     * Manual checks returned by the checker.
     */
    manual?: number;

    /**
     * Passing rules returned by the checker.
     */
    pass?: number;

    /**
     * Ignored results returned by the checker.
     */
    ignored?: number;
}

/**
 * Summary metadata for a single IBM accessibility-checker scan.
 */
export interface AccessibilityReportSummary {
    /**
     * URL or content target scanned by IBM accessibility-checker.
     */
    URL?: string;

    /**
     * Result counts grouped by IBM accessibility-checker level.
     */
    counts?: AccessibilitySummaryCounts;

    /**
     * Rule archive used by the scan.
     */
    ruleArchive?: string;

    /**
     * Policies used by the scan.
     */
    policies?: string[];

    /**
     * Report levels included in the scan output.
     */
    reportLevels?: AccessibilityResultLevel[];
}

/**
 * Individual IBM accessibility-checker result entry.
 */
export interface AccessibilityReportResult {
    /**
     * IBM rule identifier.
     */
    ruleId?: string;

    /**
     * IBM reason identifier.
     */
    reasonId?: string;

    /**
     * Normalized result level.
     */
    level?: AccessibilityResultLevel;

    /**
     * Human-readable result message.
     */
    message?: string;

    /**
     * DOM and ARIA paths reported by IBM accessibility-checker.
     */
    path?: AccessibilityResultPath;

    /**
     * HTML snippet associated with the result.
     */
    snippet?: string;

    /**
     * IBM help URL for this result.
     */
    help?: string;
}

/**
 * IBM accessibility-checker report payload used by this tooling.
 */
export interface AccessibilityReport {
    /**
     * Unique scan identifier.
     */
    scanID?: string;

    /**
     * Label passed to getCompliance.
     */
    label?: string;

    /**
     * Summary for the scan.
     */
    summary?: AccessibilityReportSummary;

    /**
     * Result entries included in the report.
     */
    results?: AccessibilityReportResult[];
}

//endregion

//region Scan result helpers

/**
 * Failure details for a completed accessibility scan.
 */
export interface ScanFailure {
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
     * IBM accessibility-checker report generated for this scan.
     */
    report: AccessibilityReport;
}

/**
 * Reads the confirmed violation count from an IBM accessibility-checker report.
 */
export function getViolationCount(report: AccessibilityReport): number {
    return report.summary?.counts?.violation ?? 0;
}

/**
 * Reads the potential violation count from an IBM accessibility-checker report.
 */
export function getPotentialViolationCount(report: AccessibilityReport): number {
    return report.summary?.counts?.potentialviolation ?? 0;
}

/**
 * Creates a failure record when a scan has confirmed accessibility violations.
 */
export function createScanFailure(label: string, report: AccessibilityReport): ScanFailure | undefined {
    const violationCount = getViolationCount(report);

    if (violationCount === 0) {
        return undefined;
    }

    return {
        label,
        violationCount,
        potentialViolationCount: getPotentialViolationCount(report),
        report
    };
}

/**
 * Writes a concise accessibility scan summary to the console.
 */
export function printScanSummary(label: string, report: AccessibilityReport): void {
    const violationCount = getViolationCount(report);
    const potentialViolationCount = getPotentialViolationCount(report);

    console.log(
        `${label}: ${violationCount} violation(s), ${potentialViolationCount} potential violation(s)`
    );
}

//endregion

//region Combined report types

/**
 * Scanner exception captured during the accessibility workflow.
 */
export interface CombinedScanError {
    /**
     * Scan step where the exception occurred.
     */
    label: string;

    /**
     * Scanning layer that failed.
     */
    level: "level1" | "level2";

    /**
     * Error message captured from the thrown value.
     */
    message: string;

    /**
     * Error stack captured from the thrown value.
     */
    stack?: string;
}

/**
 * One scan source where a unique accessibility issue was observed.
 */
export interface CombinedIssueSource {
    /**
     * Stable scan label, for example "level1-home" or "level2-counter-after-click".
     */
    label: string;

    /**
     * Scanning layer that found the issue.
     */
    level: "level1" | "level2";
}

/**
 * A unique accessibility issue de-duplicated across all scan layers and route states.
 */
export interface CombinedIssue {
    /**
     * Stable de-duplication key built from IBM rule data and DOM location.
     */
    key: string;

    /**
     * IBM accessibility-checker rule identifier.
     */
    ruleId: string;

    /**
     * IBM accessibility-checker result level.
     */
    level: string;

    /**
     * Human-readable IBM result message.
     */
    message: string;

    /**
     * DOM path reported by IBM accessibility-checker.
     */
    domPath?: string;

    /**
     * ARIA path reported by IBM accessibility-checker.
     */
    ariaPath?: string;

    /**
     * HTML snippet reported by IBM accessibility-checker.
     */
    snippet?: string;

    /**
     * IBM help URL for this result.
     */
    help?: string;

    /**
     * Scan sources where this unique issue was observed.
     */
    sources: CombinedIssueSource[];

    /**
     * Number of times this issue appeared across all scans.
     */
    occurrenceCount: number;
}

/**
 * Summary counts for the combined accessibility report.
 */
export interface CombinedReportSummary {
    /**
     * Total confirmed violation occurrences before de-duplication.
     */
    violationOccurrences: number;

    /**
     * Total potential violation occurrences before de-duplication.
     */
    potentialViolationOccurrences: number;

    /**
     * Unique confirmed violations after de-duplication.
     */
    uniqueViolations: number;

    /**
     * Unique potential violations after de-duplication.
     */
    uniquePotentialViolations: number;

    /**
     * Total configured scans included in this report.
     */
    scans: number;

    /**
     * Total scanner errors captured before report generation.
     */
    scanErrors: number;
}

/**
 * Combined accessibility report used for day-to-day review.
 */
export interface CombinedAccessibilityReport {
    /**
     * UTC timestamp when the combined report was generated.
     */
    generatedAt: string;

    /**
     * Summary counts for this report.
     */
    summary: CombinedReportSummary;

    /**
     * Unique accessibility issues found across both scan layers.
     */
    issues: CombinedIssue[];

    /**
     * Scanner errors captured while collecting results.
     */
    errors: CombinedScanError[];
}

/**
 * A completed IBM accessibility scan to include in the combined report.
 */
export interface ScanReportInput {
    /**
     * Stable scan label, for example "level1-home".
     */
    label: string;

    /**
     * Scanning layer that produced the report.
     */
    level: "level1" | "level2";

    /**
     * Full IBM accessibility-checker report.
     */
    report: AccessibilityReport;
}

//endregion

//region Combined report creation

/**
 * Creates one de-duplicated accessibility report from Level 1 and Level 2 IBM reports.
 */
export function createCombinedAccessibilityReport(
    scans: ScanReportInput[],
    errors: CombinedScanError[] = []
): CombinedAccessibilityReport {
    const issuesByKey = new Map<string, CombinedIssue>();
    let violationOccurrences = 0;
    let potentialViolationOccurrences = 0;

    for (const scan of scans) {
        for (const result of scan.report.results ?? []) {
            if (result.level !== "violation" && result.level !== "potentialviolation") {
                continue;
            }

            if (result.level === "violation") {
                violationOccurrences++;
            }

            if (result.level === "potentialviolation") {
                potentialViolationOccurrences++;
            }

            const key = createIssueKey(result);
            const existingIssue = issuesByKey.get(key);

            if (existingIssue === undefined) {
                issuesByKey.set(key, {
                    key,
                    ruleId: result.ruleId ?? "unknown",
                    level: result.level,
                    message: result.message ?? "",
                    domPath: result.path?.dom,
                    ariaPath: result.path?.aria,
                    snippet: result.snippet,
                    help: result.help,
                    sources: [{label: scan.label, level: scan.level}],
                    occurrenceCount: 1
                });

                continue;
            }

            existingIssue.occurrenceCount++;

            if (!existingIssue.sources.some(source => source.label === scan.label)) {
                existingIssue.sources.push({label: scan.label, level: scan.level});
            }
        }
    }

    const issues = [...issuesByKey.values()].sort(compareIssues);

    return {
        generatedAt: new Date().toISOString(),
        summary: {
            violationOccurrences,
            potentialViolationOccurrences,
            uniqueViolations: issues.filter(issue => issue.level === "violation").length,
            uniquePotentialViolations: issues.filter(issue => issue.level === "potentialviolation").length,
            scans: scans.length,
            scanErrors: errors.length
        },
        issues,
        errors
    };
}

/**
 * Writes the combined accessibility report with a timestamped filename.
 */
export async function writeCombinedAccessibilityReport(
    reportFolder: string,
    report: CombinedAccessibilityReport
): Promise<string> {
    await mkdir(reportFolder, {recursive: true});

    const timestamp = formatReportTimestamp(new Date(report.generatedAt));
    const reportPath = join(reportFolder, `accessibility_report_${timestamp}.json`);

    await writeFile(reportPath, JSON.stringify(report, null, 2), "utf8");

    return reportPath;
}

function formatReportTimestamp(timestamp: Date): string {
    const year = timestamp.getUTCFullYear().toString();
    const month = (timestamp.getUTCMonth() + 1).toString().padStart(2, "0");
    const day = timestamp.getUTCDate().toString().padStart(2, "0");
    const hour = timestamp.getUTCHours().toString().padStart(2, "0");
    const minute = timestamp.getUTCMinutes().toString().padStart(2, "0");

    return `${year}${month}${day}T${hour}${minute}Z`;
}

function createIssueKey(result: AccessibilityReportResult): string {
    return [
        result.ruleId ?? "",
        result.level ?? "",
        result.path?.dom ?? "",
        normalizeSnippet(result.snippet),
        result.message ?? ""
    ].join("|");
}

function normalizeSnippet(snippet: string | undefined): string {
    return snippet?.replace(/\s+/g, " ").trim() ?? "";
}

function compareIssues(left: CombinedIssue, right: CombinedIssue): number {
    if (left.level !== right.level) {
        return left.level === "violation" ? -1 : 1;
    }

    return left.ruleId.localeCompare(right.ruleId)
        || left.message.localeCompare(right.message)
        || (left.domPath ?? "").localeCompare(right.domPath ?? "");
}

//endregion