import { t } from '../i18n';
import type { TrashType } from '../entities/trash';

interface HudState {
  score: number;
  carryCount: number;
  carryMax: number;
  carryTypes: TrashType[];
  disposedCount: number;
  totalCount: number;
  collectorText: string;
  hint: string;
  elapsedSeconds: number;
  fps: number;
}

function byId<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`UI element not found: ${id}`);
  }

  return element as T;
}

function toClock(secondsRaw: number): string {
  const seconds = Math.max(0, Math.floor(secondsRaw));
  const minutesPart = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secondsPart = (seconds % 60).toString().padStart(2, '0');
  return `${minutesPart}:${secondsPart}`;
}

export class UISystem {
  private readonly scoreValue = byId<HTMLSpanElement>('score-value');
  private readonly carryValue = byId<HTMLSpanElement>('carry-value');
  private readonly carryMax = byId<HTMLSpanElement>('carry-max');
  private readonly progressValue = byId<HTMLSpanElement>('progress-value');
  private readonly collectorValue = byId<HTMLSpanElement>('collector-value');
  private readonly fpsValue = byId<HTMLSpanElement>('fps-value');
  private readonly hintText = byId<HTMLDivElement>('hint-text');
  private readonly eventText = byId<HTMLDivElement>('event-text');
  private readonly timerValue = byId<HTMLSpanElement>('timer-value');
  private readonly winOverlay = byId<HTMLDivElement>('win-overlay');
  private readonly winSummary = byId<HTMLParagraphElement>('win-summary');
  private readonly disposeBadge = byId<HTMLDivElement>('dispose-badge');
  private readonly disposeBadgeIcon = byId<HTMLDivElement>('dispose-badge-icon');
  private readonly disposeBadgeText = byId<HTMLDivElement>('dispose-badge-text');
  private readonly carryItemLeft = byId<HTMLDivElement>('carry-item-left');
  private readonly carryItemRight = byId<HTMLDivElement>('carry-item-right');

  private eventMessage = '';
  private eventMessageUntilMs = 0;
  private disposeBadgeUntilMs = 0;
  private carryRightType: TrashType | null = null;
  private carryLeftType: TrashType | null = null;

  public constructor() {
    this.disposeBadgeText.textContent = t('ui.disposePraise');
  }

  public update(state: HudState): void {
    this.scoreValue.textContent = state.score.toString();
    this.carryValue.textContent = state.carryCount.toString();
    this.carryMax.textContent = state.carryMax.toString();
    this.progressValue.textContent = `${state.disposedCount} / ${state.totalCount}`;
    this.collectorValue.textContent = state.collectorText;
    this.fpsValue.textContent = Math.max(0, Math.round(state.fps)).toString();
    this.hintText.textContent = state.hint;
    this.timerValue.textContent = toClock(state.elapsedSeconds);

    if (performance.now() <= this.eventMessageUntilMs) {
      this.eventText.textContent = this.eventMessage;
      this.eventText.classList.remove('hidden');
    } else {
      this.eventText.classList.add('hidden');
    }

    if (performance.now() <= this.disposeBadgeUntilMs) {
      this.disposeBadge.classList.remove('hidden');
    } else {
      this.disposeBadge.classList.add('hidden');
    }

    this.renderCarryItems(state.carryTypes);
  }

  public showWin(score: number, disposedCount: number, totalCount: number, elapsedSeconds: number): void {
    this.winSummary.textContent = t('win.summary', {
      score,
      disposed: disposedCount,
      total: totalCount,
      time: toClock(elapsedSeconds)
    });
    this.winOverlay.classList.remove('hidden');
  }

  public showEvent(message: string, durationMs = 1200): void {
    this.eventMessage = message;
    this.eventMessageUntilMs = performance.now() + durationMs;
  }

  public showDisposePraise(durationMs = 2000): void {
    this.disposeBadgeUntilMs = performance.now() + durationMs;
    this.disposeBadge.classList.remove('hidden');

    this.disposeBadgeIcon.classList.remove('spin');
    void this.disposeBadgeIcon.offsetWidth;
    this.disposeBadgeIcon.classList.add('spin');
  }

  private renderCarryItems(carryTypes: TrashType[]): void {
    const rightType = carryTypes[0] ?? null;
    const leftType = carryTypes[1] ?? null;

    this.updateCarrySlot(this.carryItemRight, rightType, this.carryRightType, 'right');
    this.updateCarrySlot(this.carryItemLeft, leftType, this.carryLeftType, 'left');

    this.carryRightType = rightType;
    this.carryLeftType = leftType;
  }

  private updateCarrySlot(
    element: HTMLDivElement,
    type: TrashType | null,
    previousType: TrashType | null,
    side: 'left' | 'right'
  ): void {
    if (!type) {
      element.classList.add('hidden');
      element.textContent = '';
      return;
    }

    element.classList.remove('hidden');
    element.textContent = this.getTrashIcon(type);
    element.dataset.type = type;

    if (type !== previousType) {
      element.classList.remove('enter-left', 'enter-right');
      void element.offsetWidth;
      element.classList.add(side === 'right' ? 'enter-right' : 'enter-left');
    }
  }

  private getTrashIcon(type: TrashType): string {
    if (type === 'paper') return '📰';
    if (type === 'plasticBottle') return '🧴';
    if (type === 'banana') return '🍌';
    if (type === 'cigarettePack') return '🚬';
    if (type === 'box') return '📦';
    return '🗑️';
  }
}
