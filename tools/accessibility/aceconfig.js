module.exports = {
    ruleArchive: "latest",
    policies: ["IBM_Accessibility"],
    failLevels: ["violation"],
    reportLevels: ["violation", "potentialviolation"],
    // outputFormat: ["json", "html"],
    outputFormat: ["disable"],
    outputFolder: "results",
    outputFilenameTimestamp: false,
    baselineFolder: "baselines",
    cacheFolder: ".cache/accessibility-checker",
    puppeteerArgs: ["--no-sandbox", "--disable-setuid-sandbox"]
};