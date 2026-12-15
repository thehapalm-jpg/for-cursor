import { getLocalStorageKey, LOCAL_LEGACY_KEY } from "./constants.js";
import { formatCompiledSongs } from "./song-compiler.js";

let storageModuleId = "song-therapy";

export function setStateModuleId(moduleId) {
  storageModuleId = moduleId;
}

export function defaultState() {
  return {
    programStart: null,
    currentDay: 1,
    mode: "program",
    phaseIndex: 0,
    fields: {},
    completedDays: [],
    quickSessions: [],
    quickDraft: { mood: "", body: "" },
    songStanzas: [],
    onboardingSeen: false,
    _moduleId: null,
    _ownerUserId: null,
  };
}

export function localStateOwnedBy(state, userId) {
  if (!stateHasContent(state)) return true;
  if (!userId) return true;
  return state._ownerUserId === userId;
}

function stampStateOwner(state, userId) {
  if (userId) state._ownerUserId = userId;
  return state;
}

function isLikelySongDataInEvenings(state) {
  const keys = Object.keys(state.fields || {});
  if (state.songStanzas?.length) return true;
  if (keys.some((k) => /_(song)$/.test(k) || k.startsWith("d0_"))) return true;
  const sample = keys
    .slice(0, 8)
    .map((k) => state.fields[k])
    .join(" ");
  if (/Горацио|думер|сисадмин|таю-таю|песн/i.test(sample)) return true;
  return false;
}

function sanitizeWrongModuleState(state, moduleId) {
  const keptOnboarding = moduleId === "fourteen-evenings" ? Boolean(state.onboardingSeen) : false;
  const fresh = defaultState();
  fresh._moduleId = moduleId;
  if (moduleId === "fourteen-evenings") fresh.onboardingSeen = keptOnboarding;
  return fresh;
}

export function migrateState(state, moduleId = storageModuleId) {
  if (!state.quickSessions) state.quickSessions = [];
  if (!state.quickDraft) state.quickDraft = { mood: "", body: "" };
  if (state.quickDraft.song != null && state.quickDraft.body == null) {
    state.quickDraft.body = state.quickDraft.song;
    delete state.quickDraft.song;
  }
  if (!state.fields) state.fields = {};
  if (!state.completedDays) state.completedDays = [];
  if (!state.songStanzas) state.songStanzas = [];
  if (state.onboardingSeen == null) state.onboardingSeen = false;

  state.quickSessions?.forEach((s) => {
    if (s.song != null && s.body == null) s.body = s.song;
  });

  if (state._moduleId && state._moduleId !== moduleId) {
    return sanitizeWrongModuleState(state, moduleId);
  }

  if (moduleId === "fourteen-evenings") {
    state.songStanzas = [];
    if (isLikelySongDataInEvenings(state)) {
      return sanitizeWrongModuleState(state, moduleId);
    }
    state._moduleId = "fourteen-evenings";
    return state;
  }

  if (moduleId === "song-therapy") {
    state._moduleId = "song-therapy";
  }

  if (moduleId !== "song-therapy") {
    return state;
  }

  const oldMood = state.fields?.["d0_write_mood"] ?? "";
  const oldSong = state.fields?.["d0_write_song"] ?? "";
  if (oldMood || oldSong) {
    const alreadyMigrated = state.quickSessions.some((s) => s.migratedFromV1);
    if (!alreadyMigrated) {
      state.quickSessions.unshift({
        id: `migrated-${Date.now()}`,
        savedAt: new Date().toISOString(),
        mood: oldMood,
        song: oldSong,
        migratedFromV1: true,
      });
    }
    delete state.fields["d0_write_mood"];
    delete state.fields["d0_write_song"];
  }

  return state;
}

function readAndMigrateStoredJson(raw, moduleId, userId) {
  const parsed = migrateState(
    { ...defaultState(), ...JSON.parse(raw), fields: JSON.parse(raw).fields || {} },
    moduleId
  );
  if (userId && parsed._ownerUserId && parsed._ownerUserId !== userId) {
    return defaultState();
  }
  return parsed;
}

export function loadLocalState(moduleId = storageModuleId, userId = null) {
  const storageKey = getLocalStorageKey(moduleId, userId);
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      return readAndMigrateStoredJson(raw, moduleId, userId);
    }

    if (!userId) {
      if (moduleId === "song-therapy") {
        const legacy = localStorage.getItem(LOCAL_LEGACY_KEY);
        if (legacy) {
          const parsed = readAndMigrateStoredJson(legacy, moduleId, null);
          localStorage.setItem(storageKey, JSON.stringify(parsed));
          return parsed;
        }
        const legacyV2 = localStorage.getItem("song-therapy-v2");
        if (legacyV2) {
          const parsed = readAndMigrateStoredJson(legacyV2, moduleId, null);
          localStorage.setItem(storageKey, JSON.stringify(parsed));
          return parsed;
        }
      }
      return defaultState();
    }

    const legacyShared = localStorage.getItem(getLocalStorageKey(moduleId));
    if (legacyShared) {
      const parsed = readAndMigrateStoredJson(legacyShared, moduleId, userId);
      if (localStateOwnedBy(parsed, userId)) {
        saveLocalState(parsed, moduleId, userId);
        return parsed;
      }
    }

    return defaultState();
  } catch {
    return defaultState();
  }
}

export function saveLocalState(state, moduleId = storageModuleId, userId = null) {
  const toSave = stampStateOwner({ ...state }, userId);
  localStorage.setItem(getLocalStorageKey(moduleId, userId), JSON.stringify(toSave));
}

export function stateHasContent(state) {
  if (!state) return false;
  if (state.currentDay > 1) return true;
  if (state.completedDays?.length) return true;
  if (state.quickSessions?.length) return true;
  const draftBody = state.quickDraft?.body?.trim() || state.quickDraft?.song?.trim();
  if (state.quickDraft?.mood?.trim() || draftBody) return true;
  if (state.songStanzas?.length) return true;
  if (Object.values(state.fields || {}).some((v) => String(v).trim())) return true;
  return false;
}

export function fieldKey(day, phaseId, fieldId) {
  return `d${day}_${phaseId}_${fieldId}`;
}

export function getFieldValue(state, day, phaseId, fieldId) {
  return state.fields[fieldKey(day, phaseId, fieldId)] ?? "";
}

export function setFieldValue(state, day, phaseId, fieldId, value) {
  state.fields[fieldKey(day, phaseId, fieldId)] = value;
}

export function getCheckboxValues(state, day, phaseId, fieldId) {
  const raw = getFieldValue(state, day, phaseId, fieldId);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function setCheckboxValues(state, day, phaseId, fieldId, values) {
  setFieldValue(state, day, phaseId, fieldId, JSON.stringify(values));
}

export function saveQuickSession(state) {
  const mood = state.quickDraft.mood ?? "";
  const body = (state.quickDraft.body ?? state.quickDraft.song ?? "").trim();
  if (!mood.trim() && !body) return false;

  state.quickSessions.unshift({
    id: `q-${Date.now()}`,
    savedAt: new Date().toISOString(),
    mood: mood.trim(),
    body,
  });
  state.quickDraft = { mood: "", body: "" };
  return true;
}

export function getSessionBody(session) {
  return session.body ?? session.song ?? "";
}

export function deleteQuickSession(state, sessionId) {
  const idx = state.quickSessions.findIndex((s) => s.id === sessionId);
  if (idx === -1) return false;
  state.quickSessions.splice(idx, 1);
  return true;
}

export function formatSessionDate(iso) {
  try {
    return new Date(iso).toLocaleString("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function exportAll(state, moduleMeta) {
  const quickLabel = moduleMeta?.quickButtonLabel ?? "Быстрый вход";
  const sessionFallback = moduleMeta?.quickSessionSongLabel ?? "(без текста)";

  const lines = [
    `=== ${moduleMeta?.exportTitle ?? "Экспорт"} ===`,
    `Дата экспорта: ${new Date().toLocaleString("ru-RU")}`,
    `День программы: ${state.currentDay}`,
    `Завершённые дни: ${state.completedDays.join(", ") || "—"}`,
    "",
  ];

  if (state.quickSessions?.length) {
    lines.push(`=== ${quickLabel} — сохранённые сессии ===`);
    state.quickSessions.forEach((s, i) => {
      lines.push(`--- Сессия ${state.quickSessions.length - i} · ${formatSessionDate(s.savedAt)} ---`);
      if (s.mood) lines.push(`Настроение: ${s.mood}`);
      lines.push(getSessionBody(s) || sessionFallback);
      lines.push("");
    });
  }

  const draftMood = state.quickDraft?.mood?.trim();
  const draftBody = (state.quickDraft?.body ?? state.quickDraft?.song ?? "").trim();
  if (draftMood || draftBody) {
    lines.push(`=== ${quickLabel} — текущий черновик (не сохранён) ===`);
    if (draftMood) lines.push(`Настроение: ${draftMood}`);
    lines.push(draftBody || "");
    lines.push("");
  }

  if (moduleMeta?.features?.songCompiler && state.songStanzas?.length) {
    lines.push("=== Сборка песен ===");
    lines.push(formatCompiledSongs(state.songStanzas));
    lines.push("");
  }

  lines.push("=== Дни программы ===");
  const programKeys = Object.keys(state.fields).filter((k) => !k.startsWith("d0_")).sort();
  for (const key of programKeys) {
    const value = state.fields[key];
    if (!value) continue;
    lines.push(`--- ${key} ---`);
    lines.push(value);
    lines.push("");
  }

  return lines.join("\n");
}
