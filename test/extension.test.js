const assert = require('assert');
const vscode = require('vscode');
const { Cache } = require('../utils/cache');

suite('Extension Test Suite', () => {
    vscode.window.showInformationMessage('Start all tests.');

    test('Cache functionality test', () => {
        // Mock context
        const mockContext = {
            globalState: {
                data: {},
                update(key, value) {
                    this.data[key] = value;
                },
                get(key) {
                    return this.data[key];
                }
            }
        };

        const cache = new Cache(mockContext);
        
        // Test setting and getting data
        cache.set('test-key', { test: 'data' });
        const result = cache.get('test-key');
        
        assert.deepStrictEqual(result, { test: 'data' });
    });

    test('Extension activation test', async () => {
        // Test that the extension activates correctly
        const ext = vscode.extensions.getExtension('DemoPublisher.demo-extension');
        if (ext) {
            await ext.activate();
            assert.ok(ext.isActive);
        }
    });

    test('Command registration test', async () => {
        // Test that our command is registered
        const commands = await vscode.commands.getCommands(true);
        assert.ok(commands.includes('cursorRules.addRule'));
    });
});
