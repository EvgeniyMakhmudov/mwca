import type { Scene } from 'three';
import { t } from '../i18n';
import { createCityDemoLevel, createCityQuarterLevel, type LevelData } from './city_demo';

export interface GameLevelDefinition {
  id: string;
  getTitle(): string;
  getDescription(): string;
  create(scene: Scene): LevelData;
}

export const GAME_LEVELS: readonly GameLevelDefinition[] = [
  {
    id: 'city_demo',
    getTitle: () => t('level.cityDemo.name'),
    getDescription: () => t('level.cityDemo.description'),
    create: (scene) => createCityDemoLevel(scene)
  },
  {
    id: 'city_quarter',
    getTitle: () => t('level.cityQuarter.name'),
    getDescription: () => t('level.cityQuarter.description'),
    create: (scene) => createCityQuarterLevel(scene)
  }
];
