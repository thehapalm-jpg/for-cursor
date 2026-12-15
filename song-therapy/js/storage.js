/**
 * Фасад: загрузка/сохранение состояния (облако + локальный кэш).
 */
import { getUserId } from "./auth.js";
import {
  defaultState,
  migrateState,
  loadLocalState,
  saveLocalState,
  stateHasContent,
  getFieldValue,
  setFieldValue,
  getCheckboxValues,
  setCheckboxValues,
  saveQuickSession,
  deleteQuickSession,
  formatSessionDate,
  exportAll,
  getSessionBody,
} from "./state.js";
import {
  loadRemoteState,
  scheduleCloudSave,
  resetCloudState,
  setSyncStatusCallback,
  setSyncModuleId,
} from "./sync.js";
import { isCloudConfigured } from "./supabase-client.js";
import {
  getActiveModule,
  setActiveModule as setActiveModuleConfig,
  getStoredModuleId,
  setStoredModuleId,
} from "./modules.js";
import { setStateModuleId } from "./state.js";

export {
  defaultState,
  getFieldValue,
  setFieldValue,
  getCheckboxValues,
  setCheckboxValues,
  saveQuickSession,
  deleteQuickSession,
  formatSessionDate,
  exportAll,
  getSessionBody,
};

export function setSyncUI(callback) {
  setSyncStatusCallback(callback);
}

export function configureModule(moduleId) {
  setActiveModuleConfig(moduleId);
  setStateModuleId(moduleId);
  setSyncModuleId(moduleId);
}

export { getStoredModuleId, setStoredModuleId };

export async function loadState() {
  const userId = getUserId();
  const moduleId = getActiveModule().id;
  if (isCloudConfigured() && userId) {
    const { state } = await loadRemoteState(userId);
    return state;
  }
  return loadLocalState(moduleId);
}

export function saveState(state) {
  const moduleId = getActiveModule().id;
  saveLocalState(state, moduleId);
  const userId = getUserId();
  if (isCloudConfigured() && userId) {
    scheduleCloudSave(userId, state);
  }
}

export function exportState(state) {
  return exportAll(state, getActiveModule());
}

export async function resetState() {
  const userId = getUserId();
  return resetCloudState(userId);
}

export function canUseCloud() {
  return isCloudConfigured();
}
