/**
 * Generic data storage: can hold items of any type T.
 * Example: new Storage<User>(), new Storage<Note>(), new Storage<string>().
 */
export class Storage<T> {
  private items: T[] = [];

  public addItem(item: T): void {
    this.items.push(item);
  }

  /**
   * Removes the first item that is identical to `item`, or the first item
   * that satisfies the given predicate. Returns the removed item, or undefined.
   */
  public removeItem(itemOrPredicate: T | ((item: T) => boolean)): T | undefined {
    const index =
      typeof itemOrPredicate === "function"
        ? this.items.findIndex(itemOrPredicate as (item: T) => boolean)
        : this.items.indexOf(itemOrPredicate);
    if (index === -1) return undefined;
    return this.items.splice(index, 1)[0];
  }

  /** Returns a copy so the internal array cannot be modified from outside. */
  public getAllItems(): T[] {
    return [...this.items];
  }

  public findItem(predicate: (item: T) => boolean): T | undefined {
    return this.items.find(predicate);
  }

  public get size(): number {
    return this.items.length;
  }

  public clear(): void {
    this.items = [];
  }
}
