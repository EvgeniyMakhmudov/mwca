export class ScoreSystem {
  private score = 0;
  private completionBonusApplied = false;

  public addPickup(): void {
    this.score += 1;
  }

  public addDispose(): void {
    this.score += 5;
  }

  public addCompletionBonus(): void {
    if (this.completionBonusApplied) {
      return;
    }

    this.score += 50;
    this.completionBonusApplied = true;
  }

  public getScore(): number {
    return this.score;
  }
}
