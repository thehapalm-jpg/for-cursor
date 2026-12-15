import { translateSyncError } from "./errors-ru.js";
import { getSupabase, isCloudConfigured } from "./supabase-client.js";
import {
  defaultState,
  migrateState,
  loadLocalState,
  saveLocalState,
  stateHasContent,
  localStateOwnedBy,
} from "./state.js";

let activeModuleId = "song-therapy";
let saveTimer = null;
let onStatusChange = null;

export function setSyncModuleId(moduleId) {
  activeModuleId = moduleId;
}

export function cancelPendingCloudSave() {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = null;
  }
}

export async function flushCloudSave(userId, state, moduleId = activeModuleId) {
  cancelPendingCloudSave();
  if (!isCloudConfigured() || !userId) return;
  await pushCloudState(userId, state, moduleId);
}

export function setSyncStatusCallback(fn) {
  onStatusChange = fn;
}

function setStatus(status, detail = "") {
  onStatusChange?.(status, detail);
}

export async function fetchCloudState(userId) {
  const supabase = getSupabase();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("user_module_data")
    .select("data")
    .eq("user_id", userId)
    .eq("module_id", activeModuleId)
    .maybeSingle();

  if (error) throw error;
  if (!data?.data) return null;
  return migrateState({ ...defaultState(), ...data.data }, activeModuleId);
}

export async function pushCloudState(userId, state, moduleId = activeModuleId) {
  const supabase = getSupabase();
  if (!supabase) return;

  const payload = { ...state, _moduleId: moduleId };

  const { error } = await supabase.from("user_module_data").upsert(
    {
      user_id: userId,
      module_id: moduleId,
      data: payload,
    },
    { onConflict: "user_id,module_id" }
  );

  if (error) throw error;
  saveLocalState(payload, moduleId, userId);
  setStatus("saved");
}

export function scheduleCloudSave(userId, state, moduleId = activeModuleId) {
  if (!isCloudConfigured() || !userId) return;
  setStatus("saving");
  cancelPendingCloudSave();
  const snapshot = state;
  saveTimer = setTimeout(async () => {
    saveTimer = null;
    if (moduleId !== activeModuleId) return;
    try {
      await pushCloudState(userId, snapshot, moduleId);
    } catch (err) {
      console.error(err);
      setStatus("error", translateSyncError(err));
    }
  }, 1200);
}

export async function loadRemoteState(userId) {
  if (!isCloudConfigured()) {
    setStatus("offline", "Облако не настроено");
    return { state: migrateState(defaultState(), activeModuleId), source: "empty" };
  }

  setStatus("saving", "Загрузка…");
  try {
    const cloud = await fetchCloudState(userId);
    const local = loadLocalState(activeModuleId, userId);

    if (cloud && stateHasContent(cloud)) {
      saveLocalState(cloud, activeModuleId, userId);
      setStatus("saved");
      return { state: cloud, source: "cloud" };
    }

    if (stateHasContent(local) && localStateOwnedBy(local, userId)) {
      await pushCloudState(userId, local);
      setStatus("saved", "Импорт с устройства");
      return { state: local, source: "imported-local" };
    }

    const empty = defaultState();
    setStatus("saved");
    return { state: empty, source: "empty" };
  } catch (err) {
    console.error(err);
    setStatus("error", err.message);
    const fallback = migrateState(defaultState(), activeModuleId);
    return { state: fallback, source: "error" };
  }
}

export async function resetCloudState(userId) {
  const empty = defaultState();
  if (isCloudConfigured() && userId) {
    await pushCloudState(userId, empty);
  }
  saveLocalState(empty, activeModuleId, userId);
  return empty;
}
