const DENSITY_LIMITS = [Infinity, 1, .8, .65];
const SAMPLE_MS = 750;
const RECOVERY_MS = 6000;

/** Adapt the raster size of a busy group match without changing the world view. */
export class GroupRenderBudget {
  private tier = 0;
  private sampleMs = 0;
  private frames = 0;
  private recoveryMs = 0;

  get densityLimit(): number {
    return DENSITY_LIMITS[this.tier]!;
  }

  sample(frameMs: number): boolean {
    this.sampleMs += Math.min(frameMs, 150);
    this.frames++;
    if (this.frames < 6 || this.sampleMs < SAMPLE_MS) return false;

    const before = this.tier;
    const mean = this.sampleMs / this.frames;
    if (mean >= 32) {
      this.tier = Math.min(DENSITY_LIMITS.length - 1, this.tier + (mean >= 60 ? 2 : 1));
      this.recoveryMs = 0;
    } else if (mean <= 19 && this.tier > 0) {
      this.recoveryMs += this.sampleMs;
      if (this.recoveryMs >= RECOVERY_MS) {
        this.tier--;
        this.recoveryMs = 0;
      }
    } else {
      this.recoveryMs = 0;
    }
    this.sampleMs = 0;
    this.frames = 0;
    return before !== this.tier;
  }

  discardSamples(): void {
    this.sampleMs = 0;
    this.frames = 0;
    this.recoveryMs = 0;
  }
}
