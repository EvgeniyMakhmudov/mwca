import { Mesh } from 'three';

export type CollectorType = 'bin_small' | 'bin_medium' | 'tank_large';

export class CollectorEntity {
  public currentLoad = 0;

  public constructor(
    public readonly id: string,
    public readonly type: CollectorType,
    public readonly capacity: number,
    public readonly mesh: Mesh
  ) {}

  public canAccept(amount = 1): boolean {
    return this.currentLoad + amount <= this.capacity;
  }

  public addTrash(amount = 1): boolean {
    if (!this.canAccept(amount)) {
      return false;
    }

    this.currentLoad += amount;
    return true;
  }

  public isFull(): boolean {
    return this.currentLoad >= this.capacity;
  }

  public getFillText(): string {
    return `${this.currentLoad}/${this.capacity}`;
  }
}
