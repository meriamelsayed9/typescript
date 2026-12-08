import { Note } from "./Note";
import type { User } from "./User";

/**
 * A notebook that holds notes.
 *
 * Composition (NoteBook *-- Note): the notebook CREATES its notes internally
 * (addNote receives the note data, not a Note object), stores them privately,
 * and only hands out read-only copies of the list. When a note is removed, or
 * the notebook is cleared/destroyed, its notes no longer exist anywhere in the
 * system: the lifetime of every Note is bound to its NoteBook.
 */
export class NoteBook {
  private static nextNotebookId = 1;

  public readonly id: number;
  public name: string;
  private readonly notes: Note[] = [];
  private nextNoteId = 1;

  constructor(name: string) {
    if (!name || name.trim() === "") {
      throw new Error("Notebook name cannot be empty.");
    }
    this.id = NoteBook.nextNotebookId++;
    this.name = name.trim();
  }

  /** Creates a new note inside this notebook and returns it. */
  public addNote(title: string, content: string, author: User): Note {
    const note = new Note(this.nextNoteId++, title, content, author);
    this.notes.push(note);
    return note;
  }

  /** Removes (destroys) a note. Returns true if a note was removed. */
  public removeNote(noteId: number): boolean {
    const index = this.notes.findIndex((n) => n.id === noteId);
    if (index === -1) return false;
    this.notes.splice(index, 1);
    return true;
  }

  public getNote(noteId: number): Note | undefined {
    return this.notes.find((n) => n.id === noteId);
  }

  public updateNote(noteId: number, changes: { title?: string; content?: string }): Note {
    const note = this.getNote(noteId);
    if (!note) {
      throw new Error(`Note #${noteId} not found in notebook "${this.name}".`);
    }
    if (changes.title !== undefined) note.title = changes.title;
    if (changes.content !== undefined) note.content = changes.content;
    return note;
  }

  public getNotes(): ReadonlyArray<Note> {
    return [...this.notes];
  }

  public getNotesByAuthor(userId: number): Note[] {
    return this.notes.filter((n) => n.userId === userId);
  }

  public get count(): number {
    return this.notes.length;
  }

  /** Destroys all notes owned by this notebook. */
  public clear(): void {
    this.notes.length = 0;
  }

  public display(): void {
    console.log(`Notebook #${this.id} "${this.name}" (${this.count} note(s))`);
    for (const note of this.notes) {
      console.log(`  - ${note.toString()}`);
    }
  }
}
