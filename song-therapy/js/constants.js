/** @deprecated Используй getActiveModule().id; оставлено для совместимости импортов. */
export const MODULE_ID = "song-therapy";

export const LOCAL_LEGACY_KEY = "song-therapy-v1";

/** Локальный кэш: отдельный ключ на пару аккаунт + модуль (не делим данные между users в одном браузере). */
export function getLocalStorageKey(moduleId, userId = null) {
  if (userId) return `therapy-state-${userId}-${moduleId}`;
  return `therapy-state-${moduleId}`;
}