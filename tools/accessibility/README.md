# KhDemo Accessibility Checks

This folder contains IBM Equal Access accessibility-checker tooling for local Blazor development.

## Layers

Level 1 scans configured local URLs directly with IBM accessibility-checker.

Level 2 uses Playwright to open and interact with pages, then passes the live Playwright `page` object to IBM `getCompliance`.

## Policy

Scans fail only on confirmed `violation` results.
`potentialviolation` results are still included in the combined report so they can be reviewed without blocking local work or CI.
## Configuration

Daily scan configuration is in `accessibility.config.json`.

Use this file to change:

- local app base URL
- output report folder
- enabled Level 2 browsers
- routes to scan
- route actions to run before post-action scans

The current default base URL is:
`http://localhost:5143`
You can override it without editing JSON by setting:
`KHDEMO_ACCESSIBILITY_BASE_URL`
## Browser Coverage

Level 1 runs once per configured route and is not browser-specific.

Level 2 runs once per enabled browser in `accessibility.config.json`.

The current configuration enables:

- `chromium`
- `edge`

Firefox is present in the config but disabled:

```json
{
  "label": "firefox",
  "name": "firefox",
  "enabled": false
}
```

Edge uses Playwright's Chromium engine with the msedge channel:
```json
{
  "label": "edge",
  "name": "chromium",
  "channel": "msedge",
  "enabled": true
}
```
Browser labels are included in Level 2 scan labels, for example:
- level2-chromium-home
- level2-edge-home
- level2-chromium-counter-after-click


## Routes
Routes are configured in `accessibility.config.json`.

Current routes:
- /
- /counter

Add a new Blazor page by adding a route entry:
```json
{
  "label": "orders",
  "path": "/orders"
}
```

If a page state requires interaction before scanning, add an action:
```json
{
  "label": "orders",
  "path": "/orders",
  "actions": [
    {
      "type": "click",
      "role": "button",
      "name": "Create order",
      "scanLabel": "orders-create-open"
    }
  ]
}
```

## Reports
The daily combined report is written under the configured reportFolder `results`.

Reports use timestamped filenames like: `accessibility_report_20260101T0000Z.json` 

IBM's raw per-scan JSON and HTML reporters are disabled because the combined report already merges Level 1 and Level 2 results, removes duplicates, and keeps confirmed violations plus potential violations in one readable JSON file.
Playwright diagnostic reports are written under `playwright-report`, with a JSON summary at `results/playwright-results.json`, only when running the Level 2 diagnostic command.

## Combined Daily Workflow
The day-to-day command:
1. Runs Level 1 once for each configured route.
2. Runs Level 2 once for each enabled browser and configured route.
3. Runs configured route actions and scans the resulting page states.
4. De-duplicates overlapping findings.
5. Writes one timestamped combined report.
6. Fails if confirmed violations or scan errors exist.

The combined report includes:
- confirmed violation issues
- potentialviolation issues
- scan sources that observed each issue
- occurrence counts across Level 1 and Level 2
- scanner errors captured during collection

## Commands
- Install dependencies from this folder: `npm install` 
- Install Playwright browsers: `npx playwright install chromium` 
- Install Edge support if Edge is enabled and not already available on the machine: `npx playwright install msedge` 
- Run the combined daily workflow: `npm run accessibility` 
- Run Level 2 only for Playwright diagnostics: `npm run accessibility:level2`