import { User } from "./User";
import type { NoteBook } from "./NoteBook";
import type { Note } from "./Note";

export type NoteAction = "view" | "update" | "delete";

export interface ManageNoteOptions {
  title?: string;
  content?: string;
}

/**
 * Inheritance (Admin --|> User): an Admin is a User with extra privileges.
 * It reuses every property and method of User and adds note management.
 */
export class Admin extends User {
  private readonly actionLog: string[] = [];

  constructor(id: number, name: string, email: string, password: string, phone: string, age: number) {
    super(id, name, email, password, phone, age);
  }

  public override getRole(): string {
    return "Admin";
  }

  /**
   * Lets the admin manage ANY note in ANY notebook, regardless of who wrote it.
   *  - "view"   : returns the note
   *  - "update" : changes title and/or content
   *  - "delete" : removes the note from the notebook
   */
  public manageNote(
    notebook: NoteBook,
    noteId: number,
    action: NoteAction,
    options: ManageNoteOptions = {}
  ): Note | boolean {
    const note = notebook.getNote(noteId);
    if (!note) {
      throw new Error(`Note #${noteId} not found in notebook "${notebook.name}".`);
    }

    switch (action) {
      case "view":
        this.log(`viewed note #${noteId} in "${notebook.name}"`);
        return note;
      case "update":
        if (options.title === undefined && options.content === undefined) {
          throw new Error("Nothing to update: provide a title and/or content.");
        }
        notebook.updateNote(noteId, options);
        this.log(`updated note #${noteId} in "${notebook.name}"`);
        return note;
      case "delete":
        notebook.removeNote(noteId);
        this.log(`deleted note #${noteId} from "${notebook.name}"`);
        return true;
      default:
        throw new Error(`Unknown action: ${String(action)}`);
    }
  }

  /** Bulk management: deletes every note written by a given user. */
  public deleteNotesByUser(notebook: NoteBook, userId: number): number {
    const targets = notebook.getNotesByAuthor(userId);
    targets.forEach((n) => notebook.removeNote(n.id));
    this.log(`deleted ${targets.length} note(s) of user #${userId} from "${notebook.name}"`);
    return targets.length;
  }

  public getActionLog(): string[] {
    return [...this.actionLog];
  }

  public override getInfo(): string {
    // Admin can access the protected `phone` field inherited from User.
    return `${super.getInfo()}\n  Admin actions performed: ${this.actionLog.length} (contact: ${this.phone})`;
  }

  private log(message: string): void {
    this.actionLog.push(`${this.name} ${message}`);
  }
}
