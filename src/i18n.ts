type Locale = 'en' | 'ru';

const en = {
  'app.title': 'Make World Cleaner Again',
  'menu.title': 'Choose Level',
  'menu.subtitle': 'Pick a location to start the game.',
  'hud.score': 'Score',
  'hud.carry': 'Carry',
  'hud.progress': 'Progress',
  'hud.nearestCollector': 'Nearest Collector',
  'hud.time': 'Time',
  'hud.fps': 'FPS',
  'level.cityDemo.name': 'Central District',
  'level.cityDemo.description': 'Large starter location.',
  'level.cityQuarter.name': 'City Quarter',
  'level.cityQuarter.description': 'Small map with 3 collectors.',
  'hint.initial': 'Click to lock pointer. Use WASD + mouse. Press E to interact.',
  'hint.lookAt': 'Look at trash or collector and press E.',
  'hint.inventoryFull': 'Inventory is full. Use a collector first.',
  'hint.pick': 'Press E to pick trash.',
  'hint.collectorNoCarry': 'Collector {fill}. You carry nothing.',
  'hint.collectorFull': 'Collector {fill} is full.',
  'hint.dispose': 'Press E to dispose trash ({fill}).',
  'event.areaCleanedBonus': 'Area cleaned! Bonus +50',
  'event.inventoryFull': 'Inventory is full',
  'event.noTrash': 'You carry no trash',
  'event.collectorFull': 'Collector is full',
  'event.trashPicked': 'Trash picked +1',
  'event.trashDisposed': 'Trash disposed +5',
  'event.debugTrashMarkersOn': 'Trash debug markers: ON',
  'event.debugTrashMarkersOff': 'Trash debug markers: OFF',
  'ui.disposePraise': 'Nice!',
  'win.title': 'Level Complete',
  'win.defaultSummary': 'You cleaned the area.',
  'win.reload': 'Reload the page to play again.',
  'win.summary': 'Score: {score}. Disposed: {disposed}/{total}. Time: {time}.'
} as const;

type MessageKey = keyof typeof en;

const ru: Record<MessageKey, string> = {
  'app.title': 'Сделаем мир чистым снова',
  'menu.title': 'Выбор уровня',
  'menu.subtitle': 'Выберите локацию для начала игры.',
  'hud.score': 'Очки',
  'hud.carry': 'В руках',
  'hud.progress': 'Прогресс',
  'hud.nearestCollector': 'Ближайший контейнер',
  'hud.time': 'Время',
  'hud.fps': 'FPS',
  'level.cityDemo.name': 'Центральный район',
  'level.cityDemo.description': 'Большая стартовая локация.',
  'level.cityQuarter.name': 'Городской квартал',
  'level.cityQuarter.description': 'Малая карта с 3 мусорными баками.',
  'hint.initial': 'Кликните для захвата курсора. Используйте WASD + мышь. Нажмите E для взаимодействия.',
  'hint.lookAt': 'Наведитесь на мусор или контейнер и нажмите E.',
  'hint.inventoryFull': 'Инвентарь заполнен. Сначала используйте контейнер.',
  'hint.pick': 'Нажмите E, чтобы подобрать мусор.',
  'hint.collectorNoCarry': 'Контейнер {fill}. У вас нет мусора в руках.',
  'hint.collectorFull': 'Контейнер {fill} заполнен.',
  'hint.dispose': 'Нажмите E, чтобы выбросить мусор ({fill}).',
  'event.areaCleanedBonus': 'Территория очищена! Бонус +50',
  'event.inventoryFull': 'Инвентарь заполнен',
  'event.noTrash': 'У вас нет мусора в руках',
  'event.collectorFull': 'Контейнер заполнен',
  'event.trashPicked': 'Мусор подобран +1',
  'event.trashDisposed': 'Мусор выброшен +5',
  'event.debugTrashMarkersOn': 'Отладочные маркеры мусора: ВКЛ',
  'event.debugTrashMarkersOff': 'Отладочные маркеры мусора: ВЫКЛ',
  'ui.disposePraise': 'Класс!',
  'win.title': 'Уровень пройден',
  'win.defaultSummary': 'Территория очищена.',
  'win.reload': 'Обновите страницу, чтобы сыграть снова.',
  'win.summary': 'Очки: {score}. Выброшено: {disposed}/{total}. Время: {time}.'
};

const messages: Record<Locale, Record<MessageKey, string>> = {
  en,
  ru
};

function normalizeLocale(raw: string): Locale {
  const lower = raw.toLowerCase();
  if (lower.startsWith('ru')) {
    return 'ru';
  }

  return 'en';
}

function detectLocale(): Locale {
  if (typeof navigator === 'undefined') {
    return 'en';
  }

  const candidate =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages[0]
      : navigator.language;

  if (!candidate) {
    return 'en';
  }

  return normalizeLocale(candidate);
}

const currentLocale: Locale = detectLocale();

function formatTemplate(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, token: string) =>
    params[token] !== undefined ? String(params[token]) : `{${token}}`
  );
}

export function getLocale(): Locale {
  return currentLocale;
}

export function t(key: MessageKey, params: Record<string, string | number> = {}): string {
  const template = messages[currentLocale][key] ?? messages.en[key];
  return formatTemplate(template, params);
}

function setText(id: string, value: string): void {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
}

export function applyStaticTranslations(): void {
  document.title = t('app.title');
  document.documentElement.lang = getLocale();

  setText('score-label', t('hud.score'));
  setText('carry-label', t('hud.carry'));
  setText('progress-label', t('hud.progress'));
  setText('collector-label', t('hud.nearestCollector'));
  setText('time-label', t('hud.time'));
  setText('fps-label', t('hud.fps'));
  setText('level-menu-title', t('menu.title'));
  setText('level-menu-subtitle', t('menu.subtitle'));
  setText('hint-text', t('hint.initial'));
  setText('win-title', t('win.title'));
  setText('win-summary', t('win.defaultSummary'));
  setText('win-reload', t('win.reload'));
}
