import { registerDismissKeybinding } from './dismiss';
import { registerSettings } from './settings';

export const APP_NAME = 'keep-windows-open';

Hooks.once('init', async () => {
  registerSettings();
  registerDismissKeybinding();
});
