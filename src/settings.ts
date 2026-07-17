import { APP_NAME } from './main';

export enum Setting {
  PROTECT_DETACHED_WINDOWS = 'protect_detached_windows',
  CLOSE_ONE_AT_A_TIME = 'close_one_at_a_time',
}

export const registerSettings = () => {
  if (!game.settings) {
    return;
  }

  // @ts-ignore - fvtt-types requires namespace/key to be declared via SettingConfig augmentation.
  game.settings.register(APP_NAME, Setting.PROTECT_DETACHED_WINDOWS, {
    name: 'Protect Detached Windows',
    hint: 'Escape will never close a window that has been detached into its own browser window.',
    scope: 'client',
    config: true,
    type: Boolean,
    default: true,
  });

  // @ts-ignore - fvtt-types requires namespace/key to be declared via SettingConfig augmentation.
  game.settings.register(APP_NAME, Setting.CLOSE_ONE_AT_A_TIME, {
    name: 'Close One Window at a Time',
    hint: 'Escape will close only the most recently active window instead of every open window at once.',
    scope: 'client',
    config: true,
    type: Boolean,
    default: true,
  });
};

export const isProtectDetachedWindowsEnabled = (): boolean => {
  if (!game.settings) {
    return true;
  }

  // @ts-ignore - fvtt-types requires namespace/key to be declared via SettingConfig augmentation.
  const value = game.settings.get(APP_NAME, Setting.PROTECT_DETACHED_WINDOWS);

  return value as boolean;
};

export const isCloseOneAtATimeEnabled = (): boolean => {
  if (!game.settings) {
    return true;
  }

  // @ts-ignore - fvtt-types requires namespace/key to be declared via SettingConfig augmentation.
  return game.settings.get(APP_NAME, Setting.CLOSE_ONE_AT_A_TIME) as boolean;
};
