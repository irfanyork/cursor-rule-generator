const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { Cache } = require('./cache');

const REPO_API_URL = 'https://api.github.com/repos/PatrickJS/awesome-cursorrules/contents/rules';
const RULES_CACHE_KEY = 'cursor_rules_list';

/**
 * Fetch the list of cursor rules from the GitHub repository
 * @param {import('vscode').ExtensionContext} context - VS Code extension context
 * @returns {Promise<Array<{name: string, download_url: string}>>} List of rules
 */
async function fetchCursorRulesList(context) {
    const cache = new Cache(context);
    const cachedRules = cache.get(RULES_CACHE_KEY);

    const updateCache = async () => {
        try {
            const response = await axios.get(REPO_API_URL);
            const rules = response.data.map((file) => ({
                name: file.name,
                download_url: file.download_url
            }));
            cache.set(RULES_CACHE_KEY, rules);
        } catch (error) {
            console.error('Cache update failed:', error);
        }
    };

    if (cachedRules) {
        // Update cache in background
        updateCache();
        return cachedRules;
    }

    // If no cache, update it first
    await updateCache();
    return cache.get(RULES_CACHE_KEY) || [];
}

/**
 * Download cursor rule content to the workspace
 * @param {string} ruleName - Name of the rule to download
 * @param {string} folderPath - Workspace folder path
 * @param {function} onProgress - Progress callback function
 * @returns {Promise<void>}
 */
async function fetchCursorRuleContent(ruleName, folderPath, onProgress) {
    // Get all files from the rule folder
    const url = `${REPO_API_URL}/${ruleName}`;
    const folderResponse = await axios.get(url);
    const files = folderResponse.data.filter((item) => item.type === 'file');
    
    if (files.length === 0) {
        throw new Error(`No files found in ${ruleName} folder`);
    }

    let totalDownloaded = 0;
    const totalFiles = files.length;

    // Create .cursor/rules folder structure
    const cursorRulesPath = path.join(folderPath, '.cursor', 'rules', ruleName);
    if (!fs.existsSync(cursorRulesPath)) {
        fs.mkdirSync(cursorRulesPath, { recursive: true });
    }

    // Download all files
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const fileName = file.name;
        const fileDownloadUrl = file.download_url;
        const fileOutputPath = path.join(cursorRulesPath, fileName);

        const response = await axios.get(fileDownloadUrl, { responseType: 'stream' });
        const writer = fs.createWriteStream(fileOutputPath);

        await new Promise((resolve, reject) => {
            response.data.pipe(writer);
            writer.on('finish', () => {
                totalDownloaded++;
                const progress = Math.round((totalDownloaded / totalFiles) * 100);
                onProgress(progress);
                resolve();
            });
            writer.on('error', reject);
        });
    }
}

module.exports = {
    fetchCursorRulesList,
    fetchCursorRuleContent
};
