import { APP_NAME } from './main';
import {
  isCloseOneAtATimeEnabled,
  isProtectDetachedWindowsEnabled,
} from './settings';

type ClosableApplication =
  | foundry.appv1.api.Application.Any
  | foundry.applications.api.ApplicationV2.Any;

const isDetached = (app: ClosableApplication): boolean => {
  if (!(app instanceof foundry.applications.api.ApplicationV2)) {
    return false;
  }

  // @ts-expect-error - `windowId` exists on ApplicationV2#window at runtime (Foundry v14's native
  // detached-window feature) but fvtt-types doesn't type it yet.
  return Boolean(app.window.windowId);
};

const getOpenWindows = (): ClosableApplication[] => {
  const v1Windows = Object.values(ui.windows);
  const v2Windows = Array.from(foundry.applications.instances.values()).filter(
    (app) => app.hasFrame
  );

  return [...v1Windows, ...v2Windows].filter((app) => app.rendered);
};

const closeWindow = (app: ClosableApplication): Promise<unknown> => {
  if (app instanceof foundry.applications.api.ApplicationV2) {
    return app.close({ closeKey: true });
  }

  return app.close();
};

const topmost = (apps: ClosableApplication[]): ClosableApplication =>
  apps.reduce((top, app) =>
    app.position.zIndex > top.position.zIndex ? app : top
  );

const onDismiss = (): boolean => {
  const protectDetached = isProtectDetachedWindowsEnabled();
  const closeOneAtATime = isCloseOneAtATimeEnabled();

  if (!protectDetached && !closeOneAtATime) {
    return false;
  }

  if (canvas?.currentMouseManager) {
    return false;
  }

  if (ui.menu?.rendered) {
    return false;
  }

  if (ui.context?.element) {
    return false;
  }

  if (foundry.nue.Tour.tourInProgress) {
    return false;
  }

  const openWindows = getOpenWindows();
  let candidates = openWindows;
  let hasProtectedDetachedWindow = false;

  if (protectDetached) {
    candidates = [];
    for (const app of openWindows) {
      if (isDetached(app)) {
        hasProtectedDetachedWindow = true;
      } else {
        candidates.push(app);
      }
    }
  }

  if (candidates.length === 0) {
    return hasProtectedDetachedWindow;
  }

  if (closeOneAtATime) {
    candidates = [topmost(candidates)];
  }

  candidates.forEach(closeWindow);

  return true;
};

export const registerDismissKeybinding = () => {
  if (!game.keybindings) {
    return;
  }

  game.keybindings.register(APP_NAME, 'dismiss', {
    name: 'Smart Dismiss',
    hint: "Overrides Escape to protect detached windows and close only the most recent window at a time, based on this module's settings.",
    uneditable: [{ key: 'Escape' }],
    precedence: CONST.KEYBINDING_PRECEDENCE.NORMAL,
    onDown: onDismiss,
  });
};
