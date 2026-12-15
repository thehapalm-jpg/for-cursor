import { initAuth, bindAuthUI, getSession, signOut } from "./auth.js";
import { translateAuthError } from "./errors-ru.js";
import { renderSongPanel, updateSongPreview } from "./song-compiler.js";
import { initThemeGenerator } from "./theme-generator.js";
import { getModulesForPicker, getActiveModule, getModuleFromUrl, MODULE_BY_ID } from "./modules.js";
import {
  loadState,
  saveState,
  resetState,
  setSyncUI,
  getFieldValue,
  setFieldValue,
  getCheckboxValues,
  setCheckboxValues,
  exportState,
  defaultState,
  saveQuickSession,
  formatSessionDate,
  deleteQuickSession,
  getSessionBody,
  configureModule,
  flushActiveModuleState,
  getStoredModuleId,
  setStoredModuleId,
  onUserSignedOut,
} from "./storage.js";

const $ = (sel, root = document) => root.querySelector(sel);

let state = defaultState();
let timerInterval = null;
let timerRemaining = 0;
let reminderInterval = null;
let reminderIndex = 0;

const els = {
  app: $("#app"),
  dayBadge: $("#day-badge"),
  dayTitle: $("#day-title"),
  dayGoal: $("#day-goal"),
  phaseNav: $("#phase-nav"),
  phaseName: $("#phase-name"),
  phaseSubtitle: $("#phase-subtitle"),
  phaseHint: $("#phase-hint"),
  theses: $("#theses"),
  timerDisplay: $("#timer-display"),
  timerBar: $("#timer-bar"),
  btnTimerStart: $("#btn-timer-start"),
  btnTimerPause: $("#btn-timer-pause"),
  btnTimerSkip: $("#btn-timer-skip"),
  fields: $("#fields"),
  stickyReminders: $("#sticky-reminders"),
  stickyText: $("#sticky-text"),
  btnPrevPhase: $("#btn-prev-phase"),
  btnNextPhase: $("#btn-next-phase"),
  btnCompleteDay: $("#btn-complete-day"),
  dayPicker: $("#day-picker"),
  btnQuick: $("#btn-quick"),
  btnExport: $("#btn-export"),
  btnReset: $("#btn-reset"),
  progressText: $("#progress-text"),
  quickPanel: $("#quick-panel"),
  syncStatus: $("#sync-status"),
  songPanel: $("#song-panel"),
  btnToggleSongs: $("#btn-toggle-songs"),
  themePanel: $("#theme-panel"),
  btnToggleThemes: $("#btn-toggle-themes"),
  mobileBtnThemes: $("#mobile-btn-themes"),
  mobileBtnSongs: $("#mobile-btn-songs"),
  modulePickerScreen: $("#module-picker-screen"),
  modulePickerList: $("#module-picker-list"),
  btnModulePickerLogout: $("#btn-module-picker-logout"),
  btnChangeModule: $("#btn-change-module"),
  moduleActiveLabel: $("#module-active-label"),
  appShell: $("#app-shell"),
  appLayout: $(".app-layout"),
  programLead: $("#program-lead"),
  fieldsOptionalNote: $("#fields-optional-note"),
  onboardingScreen: $("#onboarding-screen"),
  onboardingTitle: $("#onboarding-title"),
  onboardingBody: $("#onboarding-body"),
  btnOnboardingStart: $("#btn-onboarding-start"),
  btnAboutProgram: $("#btn-about-program"),
  modulePickerHint: $(".module-picker-hint"),
};

let themeGeneratorReady = false;
let onboardingReviewMode = false;

function getQuickBodyDraft() {
  return state.quickDraft?.body ?? state.quickDraft?.song ?? "";
}

function setQuickBodyDraft(value) {
  state.quickDraft.body = value;
  if ("song" in state.quickDraft) delete state.quickDraft.song;
}

function updateMobileDockState() {
  const themeOpen = els.themePanel?.classList.contains("theme-panel-open");
  const songOpen = els.songPanel?.classList.contains("song-panel-open");
  els.mobileBtnThemes?.classList.toggle("active", themeOpen);
  els.mobileBtnSongs?.classList.toggle("active", songOpen);
  document.body.classList.toggle("mobile-panel-open", themeOpen || songOpen);
}

function closeSidePanels() {
  els.songPanel?.classList.remove("song-panel-open");
  els.themePanel?.classList.remove("theme-panel-open");
  updateMobileDockState();
}

function openThemePanel() {
  els.themePanel?.classList.add("theme-panel-open");
  els.songPanel?.classList.remove("song-panel-open");
  updateMobileDockState();
}

function openSongPanel() {
  els.songPanel?.classList.add("song-panel-open");
  els.themePanel?.classList.remove("theme-panel-open");
  updateMobileDockState();
}

function toggleThemePanel() {
  if (els.themePanel?.classList.contains("theme-panel-open")) {
    closeSidePanels();
  } else {
    openThemePanel();
  }
}

function toggleSongPanel() {
  if (els.songPanel?.classList.contains("song-panel-open")) {
    closeSidePanels();
  } else {
    openSongPanel();
  }
}

function updateSyncStatus(status, detail = "") {
  const el = els.syncStatus;
  if (!el) return;
  el.className = `sync-status sync-${status}`;
  const labels = {
    saved: "Сохранено",
    saving: "Сохранение…",
    error: "Ошибка",
    offline: "Офлайн",
  };
  el.textContent = "●";
  el.title = detail || labels[status] || status;
}

function getActiveProgram() {
  const mod = getActiveModule();
  return state.mode === "quick" ? mod.quickMode : mod.days.find((d) => d.day === state.currentDay);
}

function getPhases() {
  const program = getActiveProgram();
  return program?.phases ?? [];
}

function getCurrentPhase() {
  return getPhases()[state.phaseIndex];
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function persist() {
  saveState(state);
}

function renderDayPicker() {
  els.dayPicker.innerHTML = "";
  getActiveModule().days.forEach((d) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "day-pill";
    if (d.day === state.currentDay && state.mode === "program") btn.classList.add("active");
    if (state.completedDays.includes(d.day)) btn.classList.add("done");
    btn.textContent = d.day;
    btn.title = d.title;
    btn.addEventListener("click", () => {
      state.mode = "program";
      state.currentDay = d.day;
      state.phaseIndex = 0;
      stopTimer();
      persist();
      render();
    });
    els.dayPicker.appendChild(btn);
  });
}

function renderPhaseNav() {
  const phases = getPhases();
  els.phaseNav.innerHTML = "";
  phases.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "phase-pill";
    if (i === state.phaseIndex) btn.classList.add("active");
    if (i < state.phaseIndex) btn.classList.add("done");
    btn.textContent = `${i + 1}. ${p.name}`;
    btn.addEventListener("click", () => {
      state.phaseIndex = i;
      stopTimer();
      persist();
      render();
    });
    els.phaseNav.appendChild(btn);
  });
}

function renderTheses(theses) {
  els.theses.innerHTML = "";
  theses.forEach((t) => {
    const span = document.createElement("span");
    span.className = "thesis";
    span.textContent = t;
    els.theses.appendChild(span);
  });
}

function renderQuickHistory() {
  if (!els.quickPanel) return;
  els.quickPanel.innerHTML = "";
  const mod = getActiveModule();

  const inWritePhase = state.mode === "quick" && getCurrentPhase()?.id === "write";
  if (!inWritePhase) {
    els.quickPanel.hidden = true;
    return;
  }

  els.quickPanel.hidden = false;

  const header = document.createElement("div");
  header.className = "quick-panel-header";
  header.innerHTML = `<h3>${mod.quickPanelHeader}</h3><p>Новое поле ниже — всегда пустое. Старое не трогай.</p>`;
  els.quickPanel.appendChild(header);

  if (!state.quickSessions.length) {
    const empty = document.createElement("p");
    empty.className = "quick-empty";
    empty.textContent = mod.quickPanelNoSessions;
    els.quickPanel.appendChild(empty);
  } else {
    const list = document.createElement("div");
    list.className = "quick-sessions";
    state.quickSessions.forEach((session, index) => {
      const card = document.createElement("details");
      card.className = "quick-session";
      const num = state.quickSessions.length - index;
      const preview = getSessionBody(session).split("\n")[0] || "—";
      card.innerHTML = `<summary><span class="quick-session-num">#${num}</span> <span class="quick-session-date">${formatSessionDate(session.savedAt)}</span> <span class="quick-session-mood">${session.mood || "без слова"}</span> <span class="quick-session-preview">${preview}</span></summary>`;
      const body = document.createElement("div");
      body.className = "quick-session-body";
      if (session.mood) {
        const moodLine = document.createElement("p");
        moodLine.innerHTML = `<strong>Настроение:</strong> ${session.mood}`;
        body.appendChild(moodLine);
      }
      const pre = document.createElement("pre");
      pre.textContent = getSessionBody(session);
      body.appendChild(pre);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn-delete-session";
      delBtn.textContent = "Удалить эту сессию";
      delBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const label = session.mood || preview.slice(0, 40) || "сессию";
        if (!confirm(`Удалить «${label}»? Текст не восстановится.`)) return;
        deleteQuickSession(state, session.id);
        persist();
        render();
      });
      body.appendChild(delBtn);

      card.appendChild(body);
      list.appendChild(card);
    });
    els.quickPanel.appendChild(list);
  }

  const saveRow = document.createElement("div");
  saveRow.className = "quick-save-row";
  const btnSave = document.createElement("button");
  btnSave.type = "button";
  btnSave.className = "btn-save-session";
  btnSave.textContent = mod.quickSaveButton;
  btnSave.addEventListener("click", () => {
    const saved = saveQuickSession(state);
    if (!saved) {
      alert(mod.quickSessionEmptyHint);
      return;
    }
    persist();
    render();
  });
  saveRow.appendChild(btnSave);
  els.quickPanel.appendChild(saveRow);
}

function renderFields(phase) {
  els.fields.innerHTML = "";
  const dayKey = state.mode === "quick" ? 0 : state.currentDay;
  const isQuickWrite = state.mode === "quick" && phase.id === "write";

  if (isQuickWrite) {
    renderQuickHistory();
  } else if (els.quickPanel) {
    els.quickPanel.hidden = true;
  }

  phase.fields.forEach((field) => {
    const wrap = document.createElement("div");
    wrap.className = "field";

    const label = document.createElement("label");
    const optionalTag =
      getActiveModule().id === "fourteen-evenings" && field.type !== "checkboxes" ? " (необязательно)" : "";
    label.textContent = `${field.label}${optionalTag}`;
    wrap.appendChild(label);

    if (field.type === "checkboxes") {
      const group = document.createElement("div");
      group.className = "checkbox-group";
      const selected = getCheckboxValues(state, dayKey, phase.id, field.id);

      field.options.forEach((opt) => {
        const row = document.createElement("label");
        row.className = "checkbox-row";
        const input = document.createElement("input");
        input.type = "checkbox";
        input.checked = selected.includes(opt);
        input.addEventListener("change", () => {
          const vals = getCheckboxValues(state, dayKey, phase.id, field.id);
          if (input.checked) vals.push(opt);
          else {
            const idx = vals.indexOf(opt);
            if (idx >= 0) vals.splice(idx, 1);
          }
          setCheckboxValues(state, dayKey, phase.id, field.id, vals);
          persist();
        });
        row.appendChild(input);
        const span = document.createElement("span");
        span.textContent = opt;
        row.appendChild(span);
        group.appendChild(row);
      });
      wrap.appendChild(group);
    } else if (field.multiline) {
      const ta = document.createElement("textarea");
      ta.rows = 5;
      ta.placeholder = field.placeholder || "";
      if (isQuickWrite) {
        ta.value = field.id === "mood" ? state.quickDraft.mood : getQuickBodyDraft();
        ta.addEventListener("input", () => {
          if (field.id === "mood") state.quickDraft.mood = ta.value;
          else setQuickBodyDraft(ta.value);
          persist();
        });
      } else {
        ta.value = getFieldValue(state, dayKey, phase.id, field.id);
        ta.addEventListener("input", () => {
          setFieldValue(state, dayKey, phase.id, field.id, ta.value);
          persist();
        });
      }
      wrap.appendChild(ta);
    } else {
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = field.placeholder || "";
      if (isQuickWrite) {
        input.value = field.id === "mood" ? state.quickDraft.mood : getQuickBodyDraft();
        input.addEventListener("input", () => {
          if (field.id === "mood") state.quickDraft.mood = input.value;
          else setQuickBodyDraft(input.value);
          persist();
        });
      } else {
        input.value = getFieldValue(state, dayKey, phase.id, field.id);
        input.addEventListener("input", () => {
          setFieldValue(state, dayKey, phase.id, field.id, input.value);
          persist();
        });
      }
      wrap.appendChild(input);
    }

    els.fields.appendChild(wrap);
  });

  if (isQuickWrite) {
    const note = document.createElement("p");
    note.className = "quick-draft-note";
    note.textContent = getActiveModule().quickDraftNote;
    els.fields.appendChild(note);
  }
}

function isWritePhase(phase) {
  if (!phase) return false;
  return ["write", "touch", "one", "secret"].includes(phase.id);
}

function startStickyReminders(phase) {
  stopStickyReminders();
  const fallback = getActiveModule().writeReminders;
  const list = phase.theses?.length ? phase.theses : fallback;
  reminderIndex = 0;
  els.stickyText.textContent = list[0];
  els.stickyReminders.hidden = false;

  reminderInterval = setInterval(() => {
    reminderIndex = (reminderIndex + 1) % list.length;
    els.stickyText.textContent = list[reminderIndex];
    els.stickyReminders.classList.remove("flash");
    requestAnimationFrame(() => els.stickyReminders.classList.add("flash"));
  }, 4000);
}

function stopStickyReminders() {
  if (reminderInterval) {
    clearInterval(reminderInterval);
    reminderInterval = null;
  }
  els.stickyReminders.hidden = true;
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateTimerUI(phase) {
  const total = phase.duration;
  const pct = total > 0 ? ((total - timerRemaining) / total) * 100 : 0;
  els.timerDisplay.textContent = formatTime(timerRemaining);
  els.timerBar.style.width = `${pct}%`;
}

function startTimer(phase) {
  stopTimer();
  timerRemaining = phase.duration;
  updateTimerUI(phase);
  timerInterval = setInterval(() => {
    timerRemaining -= 1;
    if (timerRemaining <= 0) {
      stopTimer();
      timerRemaining = 0;
      updateTimerUI(phase);
      els.timerDisplay.classList.add("done");
      setTimeout(() => els.timerDisplay.classList.remove("done"), 800);
      return;
    }
    updateTimerUI(phase);
  }, 1000);
}

function render() {
  const program = getActiveProgram();
  if (!program) return;

  const phases = getPhases();
  if (!phases.length) return;
  let phaseIndex = state.phaseIndex;
  if (phaseIndex < 0 || phaseIndex >= phases.length) {
    phaseIndex = 0;
    state.phaseIndex = 0;
  }
  const phase = phases[phaseIndex];
  if (!phase) return;

  const mod = getActiveModule();
  if (els.moduleActiveLabel) els.moduleActiveLabel.textContent = mod.label;
  if (els.btnCompleteDay) els.btnCompleteDay.textContent = mod.completeDayLabel;

  if (state.mode === "quick") {
    els.dayBadge.textContent = mod.quickModeBadge;
    const n = state.quickSessions?.length ?? 0;
    els.progressText.textContent = `Сохранено сессий: ${n}. Поля ниже — новый черновик.`;
  } else {
    els.dayBadge.textContent = `День ${program.day} / 14`;
    const done = state.completedDays.length;
    els.progressText.textContent = `Завершено дней: ${done}. Сегодня: ${program.title}`;
    if (!state.programStart) {
      state.programStart = new Date().toISOString();
      persist();
    }
  }

  els.dayTitle.textContent = program.title;
  els.dayGoal.textContent = program.goal;

  if (els.programLead) {
    const lead = mod.programLead?.trim();
    if (lead && state.mode === "program") {
      els.programLead.textContent = lead;
      els.programLead.hidden = false;
    } else {
      els.programLead.hidden = true;
    }
  }

  if (els.fieldsOptionalNote) {
    const note = mod.fieldsOptionalNote?.trim();
    const showNote = note && phase.fields?.length > 0;
    els.fieldsOptionalNote.textContent = showNote ? note : "";
    els.fieldsOptionalNote.hidden = !showNote;
  }

  renderDayPicker();
  renderPhaseNav();

  els.phaseName.textContent = phase.name;
  if (els.phaseSubtitle) {
    const sub = phase.subtitle?.trim();
    if (sub) {
      els.phaseSubtitle.textContent = sub;
      els.phaseSubtitle.hidden = false;
    } else {
      els.phaseSubtitle.hidden = true;
    }
  }
  els.phaseHint.textContent = phase.hint;
  renderTheses(phase.theses || []);
  renderFields(phase);

  timerRemaining = phase.duration;
  updateTimerUI(phase);

  if (isWritePhase(phase)) {
    startStickyReminders(phase);
  } else {
    stopStickyReminders();
  }

  els.btnPrevPhase.disabled = state.phaseIndex === 0;
  const isLast = state.phaseIndex >= phases.length - 1;
  els.btnNextPhase.hidden = isLast;
  els.btnCompleteDay.hidden = !isLast || state.mode === "quick";

  els.btnQuick.classList.toggle("active", state.mode === "quick");

  renderSongCompiler();
}

function renderSongCompiler() {
  if (!getActiveModule().features.songCompiler) return;
  renderSongPanel(els.songPanel, state, {
    getStanzas: () => state.songStanzas,
    onChange: (songStanzas, options = { fullRender: true }) => {
      state.songStanzas = songStanzas;
      persist();
      if (options.fullRender) {
        renderSongCompiler();
      } else {
        updateSongPreview(els.songPanel, songStanzas);
      }
    },
  });
}

els.btnToggleSongs?.addEventListener("click", toggleSongPanel);
els.btnToggleThemes?.addEventListener("click", toggleThemePanel);
els.mobileBtnThemes?.addEventListener("click", toggleThemePanel);
els.mobileBtnSongs?.addEventListener("click", toggleSongPanel);

function ensureThemeGenerator() {
  if (!getActiveModule().features.themes || !els.themePanel || themeGeneratorReady) return;
  initThemeGenerator(els.themePanel);
  themeGeneratorReady = true;
}

function applyModuleChrome() {
  const mod = getActiveModule();
  document.body.className = `module-${mod.id}`;

  const showSongTools = mod.features.songs;
  els.appLayout?.classList.toggle("app-layout--single", !showSongTools);
  els.btnToggleThemes?.toggleAttribute("hidden", !mod.features.themes);
  els.btnToggleSongs?.toggleAttribute("hidden", !showSongTools);
  els.mobileBtnThemes?.toggleAttribute("hidden", !mod.features.themes);
  els.mobileBtnSongs?.toggleAttribute("hidden", !showSongTools);
  document.querySelector(".mobile-dock")?.toggleAttribute("hidden", !showSongTools);
  els.songPanel?.toggleAttribute("hidden", !showSongTools);
  els.themePanel?.toggleAttribute("hidden", !mod.features.themes);

  if (!showSongTools) {
    els.songPanel?.replaceChildren();
    closeSidePanels();
  } else {
    els.songPanel?.removeAttribute("hidden");
  }
  if (!mod.features.themes) {
    els.themePanel?.replaceChildren();
  } else {
    els.themePanel?.removeAttribute("hidden");
    ensureThemeGenerator();
  }

  if (els.btnQuick) {
    els.btnQuick.textContent = mod.quickButtonLabel;
    els.btnQuick.title = mod.quickButtonTitle;
  }
  if (els.btnExport) {
    els.btnExport.textContent = mod.exportButtonLabel || "Экспорт текста";
  }
  els.btnAboutProgram?.toggleAttribute("hidden", !mod.onboarding);
}

function renderModulePickerList() {
  if (!els.modulePickerList) return;
  els.modulePickerList.innerHTML = "";
  getModulesForPicker().forEach((mod) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "module-picker-option";
    btn.innerHTML = `<strong>${mod.label}</strong><span>${mod.description}</span>`;
    btn.addEventListener("click", () => openModule(mod.id));
    els.modulePickerList.appendChild(btn);
  });
}

function showModulePicker() {
  renderModulePickerList();
  els.appShell?.setAttribute("hidden", "");
  els.onboardingScreen?.setAttribute("hidden", "");
  els.modulePickerScreen?.removeAttribute("hidden");
  if (els.modulePickerHint) {
    els.modulePickerHint.hidden = Boolean(getModuleFromUrl());
  }
}

function needsOnboarding() {
  const mod = getActiveModule();
  return Boolean(mod.onboarding) && !state.onboardingSeen;
}

function renderOnboardingContent(isReview) {
  const mod = getActiveModule();
  const data = mod.onboarding;
  if (!data || !els.onboardingBody) return;

  onboardingReviewMode = isReview;
  if (els.onboardingTitle) els.onboardingTitle.textContent = data.title;
  els.onboardingBody.innerHTML = "";

  data.paragraphs.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    els.onboardingBody.appendChild(p);
  });

  const h2 = document.createElement("h2");
  h2.textContent = data.stepsTitle;
  els.onboardingBody.appendChild(h2);

  const ol = document.createElement("ol");
  data.steps.forEach((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    ol.appendChild(li);
  });
  els.onboardingBody.appendChild(ol);

  if (els.btnOnboardingStart) {
    els.btnOnboardingStart.textContent = isReview ? data.ctaAgain : data.ctaFirst;
  }
}

function showOnboarding(isReview) {
  renderOnboardingContent(isReview);
  els.onboardingScreen?.removeAttribute("hidden");
}

function dismissOnboarding() {
  els.onboardingScreen?.setAttribute("hidden", "");
  if (!onboardingReviewMode) {
    state.onboardingSeen = true;
    persist();
  }
  els.appShell?.removeAttribute("hidden");
  try {
    render();
  } catch (err) {
    console.error(err);
  }
}

async function openModule(moduleId) {
  configureModule(moduleId);
  setStoredModuleId(moduleId);
  els.modulePickerScreen?.setAttribute("hidden", "");
  els.onboardingScreen?.setAttribute("hidden", "");
  try {
    state = await loadState();
  } catch (err) {
    console.error(err);
    state = defaultState();
  }
  applyModuleChrome();
  closeSidePanels();
  stopTimer();
  stopStickyReminders();

  if (needsOnboarding()) {
    els.appShell?.setAttribute("hidden", "");
    showOnboarding(false);
    return;
  }

  els.appShell?.removeAttribute("hidden");
  try {
    render();
  } catch (err) {
    console.error(err);
    alert("Не удалось открыть модуль — обнови страницу. Если повторится, напиши в поддержку.");
  }
}

els.btnOnboardingStart?.addEventListener("click", dismissOnboarding);

els.btnAboutProgram?.addEventListener("click", () => {
  els.appShell?.setAttribute("hidden", "");
  showOnboarding(true);
});

els.btnChangeModule?.addEventListener("click", async () => {
  try {
    await flushActiveModuleState(state);
  } catch (err) {
    console.error(err);
  }
  stopTimer();
  stopStickyReminders();
  showModulePicker();
});

function clearStateAfterLogout() {
  onUserSignedOut();
  state = defaultState();
  setStoredModuleId(null);
  els.modulePickerScreen?.setAttribute("hidden", "");
  els.onboardingScreen?.setAttribute("hidden", "");
  els.appShell?.setAttribute("hidden", "");
}

els.btnModulePickerLogout?.addEventListener("click", async () => {
  await signOut();
  clearStateAfterLogout();
});

function goNextPhase() {
  const phases = getPhases();
  if (state.phaseIndex < phases.length - 1) {
    state.phaseIndex += 1;
    stopTimer();
    persist();
    render();
  }
}

function goPrevPhase() {
  if (state.phaseIndex > 0) {
    state.phaseIndex -= 1;
    stopTimer();
    persist();
    render();
  }
}

function completeDay() {
  if (state.mode !== "quick" && !state.completedDays.includes(state.currentDay)) {
    state.completedDays.push(state.currentDay);
    state.completedDays.sort((a, b) => a - b);
  }
  if (state.mode === "program" && state.currentDay < 14) {
    state.currentDay += 1;
    state.phaseIndex = 0;
  }
  stopTimer();
  persist();
  render();
}

els.btnTimerStart.addEventListener("click", () => {
  const phase = getCurrentPhase();
  if (phase) startTimer(phase);
});

els.btnTimerPause.addEventListener("click", () => stopTimer());

els.btnTimerSkip.addEventListener("click", () => {
  stopTimer();
  const phase = getCurrentPhase();
  if (phase) {
    timerRemaining = 0;
    updateTimerUI(phase);
  }
});

els.btnNextPhase.addEventListener("click", goNextPhase);
els.btnPrevPhase.addEventListener("click", goPrevPhase);
els.btnCompleteDay.addEventListener("click", completeDay);

els.btnQuick.addEventListener("click", () => {
  state.mode = state.mode === "quick" ? "program" : "quick";
  state.phaseIndex = 0;
  stopTimer();
  persist();
  render();
});

els.btnExport.addEventListener("click", () => {
  const mod = getActiveModule();
  const text = exportState(state);
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${mod.exportFilePrefix}-${new Date().toISOString().slice(0, 10)}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
});

els.btnReset.addEventListener("click", async () => {
  if (!confirm("Сбросить прогресс и все поля? Тексты не восстановятся.")) return;
  state = await resetState();
  stopTimer();
  stopStickyReminders();
  render();
});

function applyAuthLeadForLockedModule() {
  const id = getModuleFromUrl();
  if (!id || !MODULE_BY_ID[id]?.authLead) return;
  const lead = document.querySelector("#auth-screen .auth-lead");
  if (lead) lead.textContent = MODULE_BY_ID[id].authLead;
}

async function bootstrap() {
  setSyncUI(updateSyncStatus);
  applyAuthLeadForLockedModule();

  try {
    await initAuth();
  } catch (err) {
    const text = err?.code || err?.name === "AuthApiError"
      ? translateAuthError(err)
      : (err.message || "Ошибка запуска");
    alert(text);
    return;
  }

  async function enterApp() {
    const moduleId = getStoredModuleId();
    if (!moduleId) {
      els.appShell?.setAttribute("hidden", "");
      showModulePicker();
      return;
    }
    await openModule(moduleId);
  }

  bindAuthUI({ onEnterApp: enterApp, onSignOut: clearStateAfterLogout });

  if (getSession()) {
    await enterApp();
  }
}

bootstrap();
