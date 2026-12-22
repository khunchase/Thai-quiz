/** Longest a single gap between answers can count, so time left idle isn't practice. */
export const MAX_GAP_SECONDS = 90;

/** Counts practice time between answers. Times are ms timestamps; methods return the seconds newly counted. */
export class PracticeClock {
  /** When the open stretch began, or null while paused. */
  private startedAt: number | null;
  /** Seconds already counted in this gap, so pauses inside it share one cap. */
  private counted = 0;

  constructor(now: number) {
    this.startedAt = now;
  }

  /** Counts the open stretch, then starts a new gap. */
  answer(now: number): number {
    if (this.startedAt === null) return 0;
    const seconds = this.countStretch(this.startedAt, now);
    this.startedAt = now;
    this.counted = 0;
    return seconds;
  }

  /** The page was hidden or the session closed: counts the open stretch and stops. */
  pause(now: number): number {
    if (this.startedAt === null) return 0;
    const seconds = this.countStretch(this.startedAt, now);
    this.startedAt = null;
    return seconds;
  }

  /** The page is visible again: the same gap continues. */
  resume(now: number): void {
    this.startedAt ??= now;
  }

  private countStretch(from: number, now: number): number {
    // The phone's clock can be set back mid-gap; that never counts as negative time.
    const elapsed = Math.max(0, (now - from) / 1000);
    const seconds = Math.min(elapsed, MAX_GAP_SECONDS - this.counted);
    this.counted += seconds;
    return seconds;
  }
}
