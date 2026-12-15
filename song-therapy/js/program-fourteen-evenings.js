/**
 * 14 вечеров: мягкий доступ к воспоминанию о школьном буллинге (триггер слова об ушах).
 * Не замена психотерапии. Тезисы — короткие, для экрана.
 */

export const SAFETY_ANCHOR = [
  "Сейчас не школа.",
  "Никто не смотрит.",
  "Можно остановиться.",
  "Пауза — не провал.",
  "Это упражнение, не экзамен.",
];

export const WRITE_REMINDERS = [
  "Пауза — норма.",
  "Криво — норма.",
  "Не дописать — норма.",
  "Это не оценка характера.",
  "Ты уже в безопасном месте.",
];

export const QUICK_MODE = {
  title: "Короткий вечер",
  goal: "Якорь и короткая запись. Сессии сохраняются отдельно — новое поле всегда пустое.",
  phases: [
    {
      id: "anchor",
      name: "Якорь",
      duration: 90,
      theses: SAFETY_ANCHOR.slice(0, 3),
      hint: "Прочитай вслух или про себя. Не анализируй.",
      fields: [],
    },
    {
      id: "write",
      name: "Запись",
      duration: 900,
      theses: WRITE_REMINDERS,
      hint: "Пиши что угодно. Таймер можно остановить раньше.",
      fields: [
        {
          id: "mood",
          label: "Одно слово — тело или настроение",
          placeholder: "сжато / злость / тепло…",
          multiline: false,
        },
        {
          id: "journal",
          label: "Запись вечера (мысли, образы, сцены)",
          placeholder: "Обрывки, факты, ощущения — или пусто.",
          multiline: true,
        },
      ],
    },
  ],
};

export const DAYS = [
  {
    day: 1,
    title: "Карта триггера",
    goal: "Увидеть связь «слово сейчас» и «школа тогда» — без лечения, только карта.",
    phases: [
      {
        id: "anchor",
        name: "Якорь",
        duration: 120,
        theses: SAFETY_ANCHOR,
        hint: "2 минуты. Просто читай фразы на экране.",
        fields: [],
      },
      {
        id: "map",
        name: "Карта",
        duration: 360,
        theses: ["Не анализируй глубоко.", "Пиши как есть.", "Коротко — достаточно."],
        hint: "6 минут. Ответь в поля — можно тезисами.",
        fields: [
          {
            id: "trigger_now",
            label: "Когда всплывает обидное слово или намёк на уши — что в теле и в голове?",
            placeholder: "Жар, сжатие, злость, хочется уйти, онемение…",
            multiline: true,
          },
          {
            id: "school",
            label: "Школа: одна сцена, которую помнишь (кратко)",
            placeholder: "Коридор, двор, кто рядом, что сказали…",
            multiline: true,
          },
          {
            id: "link",
            label: "Что в этих двух ситуациях похоже? (1–3 слова)",
            placeholder: "стыд, застрял, страх…",
            multiline: false,
          },
        ],
      },
      {
        id: "touch",
        name: "Касание",
        duration: 300,
        theses: ["Одна мысль — уже шаг.", "Можно остановиться."],
        hint: "5 минут. Минимум — одно слово о теле.",
        fields: [
          {
            id: "mood",
            label: "Одно слово — тело или настроение",
            placeholder: "…",
            multiline: false,
          },
          {
            id: "journal",
            label: "Если идёт — любая запись",
            placeholder: "Можно оставить пустым.",
            multiline: true,
          },
        ],
      },
    ],
  },
  {
    day: 2,
    title: "Чувства тогда",
    goal: "Вытащить застрявшие чувства из школьной сцены — на бумагу, не в голову.",
    phases: [
      {
        id: "anchor",
        name: "Якорь",
        duration: 90,
        theses: SAFETY_ANCHOR.slice(0, 4),
        hint: "90 секунд.",
        fields: [],
      },
      {
        id: "feelings",
        name: "Чувства",
        duration: 420,
        theses: ["Страх", "Злость", "Стыд", "Беспомощность", "Отвержение"],
        hint: "7 минут. Отметь что было + допиши своими словами.",
        fields: [
          {
            id: "felt_check",
            label: "Что было тогда? (отметь)",
            type: "checkboxes",
            options: [
              "Страх",
              "Злость",
              "Стыд",
              "Беспомощность",
              "Желание уйти",
              "Оцепенение",
              "Слёзы",
              "Желание стать невидимым",
              "Злость на себя",
              "Обида",
            ],
          },
          {
            id: "felt_free",
            label: "Что ещё было — своими словами",
            placeholder: "…",
            multiline: true,
          },
        ],
      },
      {
        id: "now",
        name: "Сейчас",
        duration: 300,
        theses: ["Тревога сейчас ≠ нападение сейчас."],
        hint: "5 минут. Что поднимается, когда вспоминаешь школу.",
        fields: [
          {
            id: "anxiety",
            label: "Что именно тревожит, когда открываешь это упражнение вечером?",
            placeholder: "Не справлюсь, всплывёт слишком много, стыдно…",
            multiline: true,
          },
          {
            id: "mood",
            label: "Одно слово — сейчас",
            placeholder: "…",
            multiline: false,
          },
        ],
      },
    ],
  },
  {
    day: 3,
    title: "Что не сказал",
    goal: "Символически выдать то, что застряло — не одноклассникам в реале, в поле здесь.",
    phases: [
      {
        id: "anchor",
        name: "Якорь",
        duration: 90,
        theses: ["Это упражнение — не разговор с ними.", "Это поле в интерфейсе."],
        hint: "90 секунд.",
        fields: [],
      },
      {
        id: "unsaid",
        name: "Невысказанное",
        duration: 420,
        theses: ["Хотел сказать", "Хотел сделать", "Не смог"],
        hint: "7 минут. Пиши в воспоминании, как если бы мог.",
        fields: [
          {
            id: "wanted_say",
            label: "Что хотел сказать тогда (тем, кто унижал, или себе)?",
            placeholder: "Отстаньте. Мне больно. Я нормальный. Мне нужна помощь…",
            multiline: true,
          },
          {
            id: "wanted_do",
            label: "Что хотел сделать?",
            placeholder: "Уйти, ударить, заплакать, позвать взрослого, спрятаться…",
            multiline: true,
          },
        ],
      },
      {
        id: "secret",
        name: "Тетрадь",
        duration: 420,
        theses: ["Никто не читает.", "Не для отчёта."],
        hint: "7 минут. Письмо в тетрадь, которую никто не видит.",
        fields: [
          {
            id: "secret_letter",
            label: "Письмо «в тетрадь» — всё что выходит",
            placeholder: "Можно бессмысленно, можно злость…",
            multiline: true,
          },
        ],
      },
      {
        id: "touch",
        name: "Касание",
        duration: 300,
        theses: ["Не обязательно.", "Или «Короткий вечер» отдельной сессией."],
        hint: "5 минут. Запись здесь — или в «Коротком вечере».",
        fields: [
          { id: "mood", label: "Одно слово", placeholder: "…", multiline: false },
          { id: "journal", label: "Если идёт — запись", placeholder: "Можно оставить пустым.", multiline: true },
        ],
      },
    ],
  },
  {
    day: 4,
    title: "Перезапись",
    goal: "Новый образ: ты не беззащитен, есть защита или другой исход.",
    phases: [
      {
        id: "anchor",
        name: "Якорь",
        duration: 90,
        theses: SAFETY_ANCHOR,
        hint: "90 секунд.",
        fields: [],
      },
      {
        id: "rescript",
        name: "Рескриптинг",
        duration: 600,
        theses: ["Ты активный.", "Не жертва навсегда.", "Можно выйти.", "Можно быть защищённым."],
        hint: "10 минут. Опиши сцену так, как тебе нужно было.",
        fields: [
          {
            id: "rescript_scene",
            label: "Новая версия сцены (как в кино — с твоим исходом)",
            placeholder: "Взрослый вмешался. Я ушёл. Меня не бросили. Я сказал…",
            multiline: true,
          },
          {
            id: "rescript_body",
            label: "Что чувствует тело в этой новой версии?",
            placeholder: "Тепло, выдох, спокойнее, злость уходит в слова…",
            multiline: true,
          },
        ],
      },
      {
        id: "touch",
        name: "Касание",
        duration: 300,
        theses: WRITE_REMINDERS.slice(0, 3),
        hint: "5 минут. Любой текст — после перезаписи.",
        fields: [
          { id: "mood", label: "Одно слово", placeholder: "…", multiline: false },
          { id: "journal", label: "Запись", placeholder: "Можно оставить пустым.", multiline: true },
        ],
      },
    ],
  },
  {
    day: 5,
    title: "Слово ≠ я",
    goal: "Явный ритуал: оскорбление тогда не определяет тебя сейчас.",
    phases: [
      {
        id: "ritual",
        name: "Ритуал",
        duration: 180,
        theses: ["Не приговор.", "Не школа.", "Не ночь перед сменой.", "Не принуждение."],
        hint: "3 минуты. Прочитай и отметь галочки.",
        fields: [
          {
            id: "ritual_check",
            label: "Сегодня это:",
            type: "checkboxes",
            options: [
              "Слово тогда — не правда обо мне сейчас",
              "Пауза — не «я слабый»",
              "Могу остановиться без наказания",
              "Никто не стоит над душой",
              "Я взрослый — контекст другой",
            ],
          },
        ],
      },
      {
        id: "write",
        name: "Запись",
        duration: 600,
        theses: WRITE_REMINDERS,
        hint: "10 минут. Свободная запись вечера.",
        fields: [
          { id: "mood", label: "Тело — одно слово", placeholder: "…", multiline: false },
          { id: "journal", label: "Запись", placeholder: "Можно оставить пустым.", multiline: true },
        ],
      },
    ],
  },
  {
    day: 6,
    title: "Правила из травмы",
    goal: "Увидеть бессознательные «должен» и снять одно на сегодня.",
    phases: [
      {
        id: "rules",
        name: "Правила",
        duration: 360,
        theses: ["Должен быть идеальным", "Должен скрывать", "Не могу злиться"],
        hint: "6 минут. Отметь что звучит внутри + выбери одно разрешение.",
        fields: [
          {
            id: "rules_check",
            label: "Какие «должен» включаются? (врач, муж, отец…)",
            type: "checkboxes",
            options: [
              "Должен выглядеть сильным",
              "Не показывать, что задело",
              "Пауза = я слабый",
              "Сначала всё идеально в голове",
              "Если злюсь — я плохой",
              "Терпеть — норма",
            ],
          },
          {
            id: "permission",
            label: "Одно разрешение на сегодня (своими словами)",
            placeholder: "Сегодня могу писать криво и 10 минут.",
            multiline: false,
          },
        ],
      },
      {
        id: "write",
        name: "Запись",
        duration: 600,
        theses: ["Помни разрешение на экране.", "Криво — по плану."],
        hint: "10 минут.",
        fields: [
          {
            id: "then_now",
            label: "Коротко: кем был тогда / кто я сейчас (без хвастовства — факты)",
            placeholder: "Тогда — один среди… Сейчас — операционная, дом, дети…",
            multiline: true,
          },
          { id: "journal", label: "Запись вечера", placeholder: "Можно оставить пустым.", multiline: true },
        ],
      },
    ],
  },
  {
    day: 7,
    title: "Мягкий вечер",
    goal: "Минимум подготовки — проверить, что можно просто писать.",
    phases: [
      {
        id: "anchor",
        name: "Якорь",
        duration: 60,
        theses: ["Уже безопасно.", "Можно мало."],
        hint: "1 минута.",
        fields: [],
      },
      {
        id: "write",
        name: "Запись",
        duration: 900,
        theses: WRITE_REMINDERS,
        hint: "15 минут. Главный блок сегодня.",
        fields: [
          { id: "mood", label: "Тело или настроение", placeholder: "…", multiline: false },
          { id: "journal", label: "Запись вечера", placeholder: "Можно оставить пустым.", multiline: true },
        ],
      },
    ],
  },
  {
    day: 8,
    title: "Ров — назвать",
    goal: "Когда «сначала надо…» — записать список и не чинить ров сегодня.",
    phases: [
      {
        id: "moat",
        name: "Ров",
        duration: 300,
        theses: ["Назвать ров.", "Не чинить ров.", "Один шаг упражнения."],
        hint: "5 минут. Список «сначала надо…» — и сознательно не делать.",
        fields: [
          {
            id: "moat_list",
            label: "«Сначала надо…» (работа, дети, усталость, всё что всплывает)",
            placeholder: "Поесть, ответить в чат, выспаться, доделать отчёт…",
            multiline: true,
          },
          {
            id: "moat_skip",
            label: "Сегодня сознательно НЕ жду (одна фраза)",
            placeholder: "Не жду идеального настроения — сажусь усталым.",
            multiline: false,
          },
        ],
      },
      {
        id: "write",
        name: "Запись",
        duration: 720,
        theses: ["Ров не чиним.", "Запись — да."],
        hint: "12 минут.",
        fields: [{ id: "journal", label: "Запись вечера", placeholder: "Можно оставить пустым.", multiline: true }],
      },
    ],
  },
  {
    day: 9,
    title: "Застрял — норма",
    goal: "Когда застрял — не бороться, метить и продолжать или выйти.",
    phases: [
      {
        id: "anchor",
        name: "Якорь",
        duration: 60,
        theses: ["Застрял ≠ тогда.", "Пауза ≠ наказание."],
        hint: "1 минута.",
        fields: [],
      },
      {
        id: "write",
        name: "Запись + метки",
        duration: 720,
        theses: ["Застрял — напиши [пауза]", "Не дописать — ок"],
        hint: "12 минут. В тексте можно вставлять [пауза] [тревога] [не помню].",
        fields: [
          {
            id: "journal",
            label: "Текст с метками",
            placeholder: "[тревога] не знаю что дальше…",
            multiline: true,
          },
        ],
      },
    ],
  },
  {
    day: 10,
    title: "Одна правда",
    goal: "Снизить вход: достаточно одной честной мысли о тогда.",
    phases: [
      {
        id: "one",
        name: "Одна мысль",
        duration: 300,
        theses: ["Одна мысль = вечер состоялся."],
        hint: "5 минут. Одна честная мысль или фраза. Можно больше — не обязательно.",
        fields: [
          { id: "one_line", label: "Одна мысль о тогда или о триггере", placeholder: "Можно пусто.", multiline: false },
          { id: "journal", label: "Если идёт — ещё", placeholder: "Можно оставить пустым.", multiline: true },
        ],
      },
    ],
  },
  {
    day: 11,
    title: "Злость",
    goal: "Разрешить злость в тексте — не только «правильный врач».",
    phases: [
      {
        id: "anger",
        name: "Злость",
        duration: 300,
        theses: ["Злость — материал.", "Не оценка."],
        hint: "5 минут. Запись злости — можно грубо, не обязательно никому показывать.",
        fields: [
          {
            id: "anger_lines",
            label: "Запись злости (можно грубо)",
            placeholder: "…",
            multiline: true,
          },
        ],
      },
      {
        id: "write",
        name: "Запись",
        duration: 720,
        theses: WRITE_REMINDERS,
        hint: "12 минут.",
        fields: [{ id: "journal", label: "Запись вечера", placeholder: "Можно оставить пустым.", multiline: true }],
      },
    ],
  },
  {
    day: 12,
    title: "Поток 15",
    goal: "Удлинить безопасное сидение с памятью и телом.",
    phases: [
      {
        id: "anchor",
        name: "Якорь",
        duration: 60,
        theses: SAFETY_ANCHOR.slice(0, 3),
        hint: "1 минута.",
        fields: [],
      },
      {
        id: "word",
        name: "Слово и реакция",
        duration: 300,
        theses: ["Не обязан писать само слово.", "Можно описать только реакцию."],
        hint: "5 минут. Если готов — напиши обидное слово; если нет — опиши звук, взгляд, жест.",
        fields: [
          {
            id: "word_or_reaction",
            label: "Слово (если готов) или описание реакции без него",
            placeholder: "Уши горят / ком в горле / хочется исчезнуть…",
            multiline: true,
          },
        ],
      },
      {
        id: "write",
        name: "Запись",
        duration: 900,
        theses: WRITE_REMINDERS,
        hint: "15 минут.",
        fields: [
          { id: "mood", label: "Тело — одно слово", placeholder: "…", multiline: false },
          { id: "journal", label: "Запись вечера", placeholder: "Можно оставить пустым.", multiline: true },
        ],
      },
    ],
  },
  {
    day: 13,
    title: "Поток 20",
    goal: "20 минут — тело учится: долго ≠ катастрофа.",
    phases: [
      {
        id: "write",
        name: "Запись",
        duration: 1200,
        theses: WRITE_REMINDERS,
        hint: "20 минут. Можно остановить таймер раньше.",
        fields: [{ id: "journal", label: "Запись вечера", placeholder: "Можно оставить пустым.", multiline: true }],
      },
    ],
  },
  {
    day: 14,
    title: "Твоя система",
    goal: "Закрепить: интерфейс = безопасное место. Выбрать режим на будущее.",
    phases: [
      {
        id: "review",
        name: "Огляд",
        duration: 420,
        theses: ["Что изменилось", "Что ещё цепляет", "Нужен ли врач"],
        hint: "7 минут. Коротко.",
        fields: [
          {
            id: "changed",
            label: "Что хоть чуть-чуть изменилось за 14 вечеров?",
            placeholder: "…",
            multiline: true,
          },
          {
            id: "still_trigger",
            label: "Что ещё триггерит или цепляет?",
            placeholder: "…",
            multiline: true,
          },
          {
            id: "therapist",
            label: "Нужен ли разговор с психотерапевтом? (честно, для себя)",
            placeholder: "да / пока нет / записаться…",
            multiline: false,
          },
          {
            id: "future_mode",
            label: "После программы: чаще «Короткий вечер» или полный день?",
            placeholder: "…",
            multiline: false,
          },
        ],
      },
      {
        id: "write",
        name: "Запись",
        duration: 900,
        theses: ["Ты знаешь систему.", "Система на экране.", "Ты — в жизни."],
        hint: "15 минут. Финальный вечер программы.",
        fields: [{ id: "journal", label: "Последняя запись программы", placeholder: "Можно оставить пустым.", multiline: true }],
      },
    ],
  },
];