export class ProgressSystem {
  private readonly picked = new Set<string>();
  private readonly disposed = new Set<string>();

  public constructor(private readonly totalTrash: number) {}

  public markPicked(trashId: string): void {
    this.picked.add(trashId);
  }

  public markDisposed(trashId: string): void {
    this.disposed.add(trashId);
  }

  public getTotal(): number {
    return this.totalTrash;
  }

  public getPickedCount(): number {
    return this.picked.size;
  }

  public getDisposedCount(): number {
    return this.disposed.size;
  }

  public getRemaining(): number {
    return Math.max(0, this.totalTrash - this.disposed.size);
  }

  public isComplete(threshold = 1): boolean {
    const required = Math.ceil(this.totalTrash * threshold);
    return this.disposed.size >= required;
  }
}
