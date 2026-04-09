import './style.css';
import { Game } from './core/game';
import { applyStaticTranslations } from './i18n';
import { GAME_LEVELS, type GameLevelDefinition } from './levels/catalog';

applyStaticTranslations();

let activeGame: Game | null = null;

const app = byId<HTMLDivElement>('app');
const levelMenu = byId<HTMLDivElement>('level-menu');
const levelList = byId<HTMLDivElement>('level-list');

renderLevelButtons(GAME_LEVELS);

function renderLevelButtons(levels: readonly GameLevelDefinition[]): void {
  levelList.innerHTML = '';

  for (let index = 0; index < levels.length; index += 1) {
    const level = levels[index];
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'level-button';
    button.dataset.levelId = level.id;

    const title = document.createElement('div');
    title.className = 'level-button-title';
    title.textContent = `${index + 1}. ${level.getTitle()}`;

    const description = document.createElement('div');
    description.className = 'level-button-description';
    description.textContent = level.getDescription();

    button.append(title, description);
    button.addEventListener('click', () => startLevel(level));
    levelList.append(button);
  }
}

function startLevel(level: GameLevelDefinition): void {
  if (activeGame) {
    activeGame.stop();
  }

  levelMenu.classList.add('hidden');
  app.classList.remove('menu-active');

  activeGame = new Game({
    canvasId: 'game-canvas',
    level
  });
  activeGame.start();
}

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Element not found: ${id}`);
  }

  return element as T;
}
