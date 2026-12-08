import type { User } from "./User";

export const DEFAULT_PREVIEW_LENGTH = 30;

/**
 * A single note.
 *
 * Association (Note --> User): every note keeps a reference to its author.
 * The author exists independently of the note; the note only "knows" it.
 * `userId` is exposed as a convenience derived from that reference.
 *
 * Note objects are created by NoteBook (composition); see NoteBook.addNote().
 */
export class Note {
  public readonly id: number;
  private _title!: string;
  private _content!: string;
  public readonly author: User;
  public readonly createdAt: Date;
  private _updatedAt: Date;

  constructor(id: number, title: string, content: string, author: User) {
    if (!author) {
      throw new Error("A note must have an author.");
    }
    this.id = id;
    this.title = title;
    this.content = content;
    this.author = author;
    this.createdAt = new Date();
    this._updatedAt = this.createdAt;
  }

  /** Id of the author (reference to User). */
  public get userId(): number {
    return this.author.id;
  }

  public get title(): string {
    return this._title;
  }

  public set title(value: string) {
    if (!value || value.trim() === "") {
      throw new Error("Note title cannot be empty.");
    }
    this._title = value.trim();
    this._updatedAt = new Date();
  }

  public get content(): string {
    return this._content;
  }

  public set content(value: string) {
    if (value === undefined || value === null) {
      throw new Error("Note content is required.");
    }
    this._content = value;
    this._updatedAt = new Date();
  }

  public get updatedAt(): Date {
    return this._updatedAt;
  }

  /** Returns a short preview of the note content. */
  public preview(maxLength: number = DEFAULT_PREVIEW_LENGTH): string {
    if (maxLength <= 0) {
      throw new RangeError("Preview length must be greater than 0.");
    }
    const text = this._content.replace(/\s+/g, " ").trim();
    if (text.length === 0) return "(empty note)";
    return text.length <= maxLength ? text : text.slice(0, maxLength).trimEnd() + "...";
  }

  public toString(): string {
    return `Note #${this.id} "${this.title}" by ${this.author.name} (userId=${this.userId}): ${this.preview()}`;
  }
}
