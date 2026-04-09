import './style.css';
import { Game } from './core/game';
import { applyStaticTranslations } from './i18n';

applyStaticTranslations();
const game = new Game({ canvasId: 'game-canvas' });
game.start();
