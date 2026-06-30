import { defineConfig, devices } from "@playwright/test";
import { scanSettings } from "./src/accessibility-config";

export default defineConfig({
    testDir: "./src",
    testMatch: "**/*.spec.ts",
    fullyParallel: false,
    workers: 1,
    reporter: [
        ["list"],
        ["html", { outputFolder: "playwright-report", open: "never" }],
        ["json", { outputFile: "results/playwright-results.json" }]
    ],
    use: {
        baseURL: scanSettings.baseUrl,
        trace: "retain-on-failure"
    },
    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"] }
        }
    ]
});