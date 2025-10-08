const vscode = require('vscode');
const { fetchCursorRulesList, fetchCursorRuleContent } = require('../utils/githubApi');

/**
 * Command to add cursor rules with multi-select capability
 * @param {import('vscode').ExtensionContext} context - VS Code extension context
 */
async function addCursorRuleCommand(context) {
    try {
        const quickPick = vscode.window.createQuickPick();
        quickPick.placeholder = 'Loading...';
        quickPick.canSelectMany = true; // Enable multi-selection
        quickPick.show();

        let rules = [];
        try {
            rules = await fetchCursorRulesList(context);
        } catch {
            vscode.window.showErrorMessage('Error loading rules list.');
            quickPick.hide();
            return;
        }

        const ruleNames = rules.map(rule => rule.name);
        quickPick.items = ruleNames.map(name => ({ label: name }));
        quickPick.placeholder = 'Select rule categories (you can select multiple)';

        const selectedItems = await new Promise((resolve) => {
            quickPick.onDidAccept(() => {
                const selections = quickPick.selectedItems.map(item => item.label);
                resolve(selections);
                quickPick.hide();
            });
            quickPick.onDidHide(() => {
                resolve(undefined);
            });
        });

        if (!selectedItems || selectedItems.length === 0) {
            vscode.window.showInformationMessage('No rules selected.');
            return;
        }

        const workspaceFolders = vscode.workspace.workspaceFolders;
        if (!workspaceFolders) {
            vscode.window.showErrorMessage('Please open a workspace first.');
            return;
        }

        const workspacePath = workspaceFolders[0].uri.fsPath;

        // Download each selected rule
        for (let i = 0; i < selectedItems.length; i++) {
            const ruleName = selectedItems[i];
            
            await vscode.window.withProgress({
                location: vscode.ProgressLocation.Notification,
                title: `Downloading ${ruleName} (${i + 1}/${selectedItems.length})...`,
                cancellable: false
            }, async (progress) => {
                await fetchCursorRuleContent(ruleName, workspacePath, (percent) => {
                    progress.report({ increment: percent });
                });
            });
        }

        vscode.window.showInformationMessage(
            `Successfully downloaded ${selectedItems.length} rule${selectedItems.length > 1 ? 's' : ''}: ${selectedItems.join(', ')}`
        );

    } catch (error) {
        vscode.window.showErrorMessage(`Error: ${error.message}`);
    }
}

module.exports = { addCursorRuleCommand };
