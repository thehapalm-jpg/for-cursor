import { DAYS as SONG_DAYS, QUICK_MODE as SONG_QUICK, WRITE_REMINDERS as SONG_WRITE } from "./program.js";
import {
  DAYS as EVENING_DAYS,
  QUICK_MODE as EVENING_QUICK,
  WRITE_REMINDERS as EVENING_WRITE,
} from "./program-fourteen-evenings.js";

const STORAGE_MODULE_KEY = "therapy-active-module";

/** @typedef {import('./program.js').QUICK_MODE} QuickModeShape */

/**
 * @type {Array<{
 *   id: string;
 *   label: string;
 *   description: string;
 *   exportFilePrefix: string;
 *   exportTitle: string;
 *   features: { themes: boolean; songs: boolean; songCompiler: boolean };
 *   days: typeof SONG_DAYS;
 *   quickMode: QuickModeShape;
 *   writeReminders: string[];
 *   quickButtonLabel: string;
 *   quickButtonTitle: string;
 *   quickModeBadge: string;
 *   completeDayLabel: string;
 * }>}
 */
export const MODULE_LIST = [
  {
    id: "song-therapy",
    label: "Песни",
    description: "14 дней — безопасный вход в письмо песен.",
    exportFilePrefix: "song-therapy",
    exportTitle: "Песни и терапия — экспорт",
    exportButtonLabel: "Экспорт текста",
    programLead: "",
    fieldsOptionalNote: "",
    features: { themes: true, songs: true, songCompiler: true },
    days: SONG_DAYS,
    quickMode: SONG_QUICK,
    writeReminders: SONG_WRITE,
    quickButtonLabel: "Быстрый вход",
    quickButtonTitle: "Якорь + песня без полного дня",
    quickModeBadge: "Быстрый вход",
    completeDayLabel: "День завершён →",
    quickSessionEmptyHint: "Напиши хотя бы слово настроения или строку песни — тогда сохраним.",
    quickPanelNoSessions: "Пока нет сохранённых сессий — после песни нажми «Сохранить сессию».",
    quickPanelHeader: "Сохранённые сессии",
    quickDraftNote:
      "Черновик внизу — только для сегодня. Нажми «Сохранить сессию», чтобы убрать в архив и очистить поля.",
    quickSaveButton: "Сохранить сессию и начать новую",
    quickSessionSongLabel: "без текста песни",
    onboarding: null,
    authLead: null,
  },
  {
    id: "fourteen-evenings",
    label: "14 вечеров",
    description: "14 вечеров — мягкий доступ к неприятному воспоминанию.",
    exportFilePrefix: "14-vecherov",
    exportTitle: "14 вечеров — дневник",
    exportButtonLabel: "Скачать дневник",
    programLead:
      "Не стихи. Пишешь для себя. Поля можно оставить пустыми — нажми «Вечер завершён».",
    fieldsOptionalNote: "Все поля на этом шаге необязательны.",
    features: { themes: false, songs: false, songCompiler: false },
    days: EVENING_DAYS,
    quickMode: EVENING_QUICK,
    writeReminders: EVENING_WRITE,
    quickButtonLabel: "Короткий вечер",
    quickButtonTitle: "Якорь + короткая запись без полного дня",
    quickModeBadge: "Короткий вечер",
    completeDayLabel: "Вечер завершён →",
    quickSessionEmptyHint: "Напиши хотя бы слово о теле или кусок записи — тогда сохраним.",
    quickPanelNoSessions: "Пока нет сохранённых сессий — после записи нажми «Сохранить сессию».",
    quickPanelHeader: "Сохранённые вечера",
    quickDraftNote:
      "Черновик внизу — только для сегодня. Нажми «Сохранить сессию», чтобы убрать в архив и очистить поля.",
    quickSaveButton: "Сохранить вечер и начать новый",
    quickSessionSongLabel: "(без текста)",
    authLead:
      "14 вечеров — приватный дневник воспоминаний. Вход по почте: записи видишь только ты.",
    onboarding: {
      title: "14 вечеров — дневник воспоминаний",
      paragraphs: [
        "Тебе предложили 14 коротких вечеров (примерно 15–30 минут), когда удобно — обычно после работы, когда дома тихо.",
        "Это личный дневник воспоминаний: школа, обидные слова, ощущения в теле сейчас. Не стихи, не экзамен и не отчёт.",
        "Зачем упражнения: берётся одно воспоминание, и в спокойной обстановке ты как бы проживаешь его снова — но уже взрослым, с опорой на тело и на бумагу. Задача не «забыть», а переписать сцену: сказать то, что не успел, представить, как бы защитил себя, отпустить напряжение. Так старое воспоминание реже дергает в повседневной жизни.",
        "Каждый вечер — несколько шагов. Сначала «Якорь» (просто прочитать). Потом вопросы, иногда «Длинная запись», в конце часто «Короткий итог» — 1–2 фразы или пусто; это не одно и то же.",
        "Писать необязательно. Поля можно оставить пустыми. Таймер — подсказка, его можно остановить. Чтобы закончить вечер, нажми «Вечер завершён».",
        "Записи хранятся только в твоём аккаунте. «Скачать дневник» — один файл со всеми вечерами (например, для психотерапевта).",
        "Это не замена врача. Если станет тяжело — можно прерваться и обратиться к специалисту.",
      ],
      stepsTitle: "Как пользоваться",
      steps: [
        "Открой вечер 1 (цифра вверху).",
        "Прочитай «Якорь», нажми «Шаг →».",
        "На шаге «Длинная запись» — основной дневник; «Короткий итог» — только завершение вечера, можно пропустить.",
        "На последнем шаге — «Вечер завершён». На следующий день откроется следующий номер.",
      ],
      ctaFirst: "Понятно, начать вечер 1",
      ctaAgain: "Закрыть",
    },
  },
];

/** Модули на экране выбора (по ссылке ?module=… — только один). */
export function getModulesForPicker() {
  const locked = getModuleFromUrl();
  if (locked) return MODULE_LIST.filter((m) => m.id === locked);
  return MODULE_LIST;
}

/** @type {Record<string, (typeof MODULE_LIST)[number]>} */
export const MODULE_BY_ID = Object.fromEntries(MODULE_LIST.map((m) => [m.id, m]));

export function getModuleFromUrl() {
  const id = new URLSearchParams(window.location.search).get("module");
  if (id && MODULE_BY_ID[id]) return id;
  return null;
}

export function getStoredModuleId() {
  const fromUrl = getModuleFromUrl();
  if (fromUrl) {
    try {
      sessionStorage.setItem(STORAGE_MODULE_KEY, fromUrl);
    } catch {
      /* ignore */
    }
    return fromUrl;
  }
  try {
    const stored = sessionStorage.getItem(STORAGE_MODULE_KEY);
    if (stored && MODULE_BY_ID[stored]) return stored;
  } catch {
    /* ignore */
  }
  return null;
}

export function setStoredModuleId(moduleId) {
  try {
    if (moduleId) sessionStorage.setItem(STORAGE_MODULE_KEY, moduleId);
    else sessionStorage.removeItem(STORAGE_MODULE_KEY);
  } catch {
    /* ignore */
  }
}

let activeModule = MODULE_BY_ID["song-therapy"];

export function setActiveModule(moduleId) {
  activeModule = MODULE_BY_ID[moduleId] ?? MODULE_BY_ID["song-therapy"];
  return activeModule;
}

export function getActiveModule() {
  return activeModule;
}