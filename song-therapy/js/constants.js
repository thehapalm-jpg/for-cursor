/** @deprecated Используй getActiveModule().id; оставлено для совместимости импортов. */
export const MODULE_ID = "song-therapy";

export const LOCAL_LEGACY_KEY = "song-therapy-v1";

export function getLocalStorageKey(moduleId) {
  return `therapy-state-${moduleId}`;
}