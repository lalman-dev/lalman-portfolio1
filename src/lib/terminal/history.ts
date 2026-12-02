/** Shell-style command history. ArrowUp walks back, ArrowDown returns to your unsent draft. */
export class History {
  private entries: string[] = [];
  private cursor = -1; // -1 means "not browsing"
  private draft = "";
  private readonly limit: number;

  constructor(limit = 200) {
    this.limit = limit;
  }

  push(entry: string): void {
    this.reset();
    const value = entry.trim();
    if (!value) return;
    if (this.entries[this.entries.length - 1] === value) return;
    this.entries.push(value);
    if (this.entries.length > this.limit) this.entries.shift();
  }

  /** ArrowUp. `current` is whatever is in the input right now. */
  prev(current: string): string | null {
    if (this.entries.length === 0) return null;
    if (this.cursor === -1) {
      this.draft = current;
      this.cursor = this.entries.length - 1;
    } else if (this.cursor > 0) {
      this.cursor -= 1;
    }
    return this.entries[this.cursor];
  }

  /** ArrowDown. Returns the draft once you walk past the newest entry. */
  next(): string | null {
    if (this.cursor === -1) return null;
    if (this.cursor < this.entries.length - 1) {
      this.cursor += 1;
      return this.entries[this.cursor];
    }
    const draft = this.draft;
    this.reset();
    return draft;
  }

  /** Call when the user edits the input by hand. */
  reset(): void {
    this.cursor = -1;
    this.draft = "";
  }

  list(): readonly string[] {
    return this.entries;
  }
}
