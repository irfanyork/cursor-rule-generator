// The module 'vscode' contains the VS Code extensibility API
const vscode = require('vscode');
const { addCursorRuleCommand } = require('./commands/addCursorRule');
const { Cache } = require('./utils/cache');

/**
 * This method is called when your extension is activated
 * Your extension is activated the very first time the command is executed
 * @param {vscode.ExtensionContext} context
 */
function activate(context) {
    // Initialize cache
    new Cache(context);
    
    console.log('Congratulations, your extension "demo-extension" is now active!');

    // Register the main command
    let disposable = vscode.commands.registerCommand('cursorRules.addRule', () => {
        return addCursorRuleCommand(context);
    });

    context.subscriptions.push(disposable);
}

/**
 * This method is called when your extension is deactivated
 */
function deactivate() {}

module.exports = {
    activate,
    deactivate
};