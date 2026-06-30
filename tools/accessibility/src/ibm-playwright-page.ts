import type { Page as PlaywrightPage } from "@playwright/test";

/**
 * Adapter shape that IBM accessibility-checker recognizes as a Playwright page.
 */
export interface IBMPlaywrightPage {
    /**
     * Constructor metadata used by IBM accessibility-checker to detect Playwright pages.
     */
    constructor: {
        /**
         * Returns the marker IBM checks with `/class Page /`.
         */
        toString(): string;
    };

    /**
     * Evaluates JavaScript in the current Playwright page.
     */
    evaluate(pageFunction: string | Function, arg?: unknown): Promise<unknown>;

    /**
     * Captures a screenshot through the current Playwright page.
     */
    screenshot(options: Parameters<PlaywrightPage["screenshot"]>[0]): Promise<Buffer>;
}

/**
 * Creates an adapter that gives IBM accessibility-checker a Playwright-shaped object it recognizes.
 */
export function createIBMPlaywrightPage(page: PlaywrightPage): IBMPlaywrightPage {
    return {
        constructor: {
            toString: () => "class Page "
        },
        evaluate: async (pageFunction: string | Function, arg?: unknown): Promise<unknown> => {
            if (arg === undefined) {
                return page.evaluate(pageFunction as Parameters<PlaywrightPage["evaluate"]>[0]);
            }

            return page.evaluate(
                pageFunction as Parameters<PlaywrightPage["evaluate"]>[0],
                arg
            );
        },
        screenshot: async (options: Parameters<PlaywrightPage["screenshot"]>[0]): Promise<Buffer> =>
            page.screenshot(options)
    };
}