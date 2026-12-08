import type { NoteBook } from "./NoteBook";

export const MIN_AGE = 18;
export const MAX_AGE = 60;

/**
 * Base class for every user of the system.
 *
 * Access modifiers:
 *  - public   : id (readonly), name, email          -> safe to read from anywhere
 *  - protected: phone                                -> visible to subclasses (e.g. Admin)
 *  - private  : password, age, notebooks             -> encapsulated, changed only through methods
 *
 * Aggregation (User o-- NoteBook): a user OWNS references to notebooks that are
 * created outside the user. Removing a notebook from the user (or deleting the
 * user) does not destroy the notebook itself.
 */
export class User {
  public readonly id: number;
  public name: string;
  private _email!: string;
  private password: string;
  protected phone: string;
  private _age!: number;
  private notebooks: NoteBook[] = [];

  constructor(id: number, name: string, email: string, password: string, phone: string, age: number) {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("User id must be a positive integer.");
    }
    if (!name || name.trim() === "") {
      throw new Error("User name is required.");
    }
    if (!password || password.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }
    this.id = id;
    this.name = name.trim();
    this.email = email; // validated by the setter
    this.password = password;
    this.phone = phone;
    this.age = age; // validated by the setter
  }

  // ---------- encapsulated properties ----------
  public get email(): string {
    return this._email;
  }

  public set email(value: string) {
    const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!pattern.test(value)) {
      throw new Error(`Invalid email address: "${value}"`);
    }
    this._email = value;
  }

  public get age(): number {
    return this._age;
  }

  public set age(value: number) {
    if (!Number.isInteger(value) || value < MIN_AGE || value > MAX_AGE) {
      throw new RangeError(`Age must be an integer between ${MIN_AGE} and ${MAX_AGE}. Received: ${value}`);
    }
    this._age = value;
  }

  public getPhone(): string {
    return this.phone;
  }

  /** The password is never exposed; it can only be checked or changed. */
  public checkPassword(candidate: string): boolean {
    return this.password === candidate;
  }

  public changePassword(oldPassword: string, newPassword: string): void {
    if (!this.checkPassword(oldPassword)) {
      throw new Error("Old password is incorrect.");
    }
    if (newPassword.length < 6) {
      throw new Error("Password must be at least 6 characters long.");
    }
    this.password = newPassword;
  }

  public getRole(): string {
    return "User";
  }

  // ---------- Aggregation with NoteBook ----------
  public addNotebook(notebook: NoteBook): void {
    if (this.notebooks.includes(notebook)) {
      throw new Error(`Notebook "${notebook.name}" is already owned by ${this.name}.`);
    }
    this.notebooks.push(notebook);
  }

  /** Detaches the notebook from the user. The notebook object keeps existing. */
  public removeNotebook(notebookId: number): NoteBook | undefined {
    const index = this.notebooks.findIndex((nb) => nb.id === notebookId);
    if (index === -1) return undefined;
    return this.notebooks.splice(index, 1)[0];
  }

  public getNotebooks(): NoteBook[] {
    return [...this.notebooks];
  }

  // ---------- required method ----------
  /** Builds the user's info (password hidden). */
  public getInfo(): string {
    return [
      `[${this.getRole()}] #${this.id}`,
      `  Name     : ${this.name}`,
      `  Email    : ${this.email}`,
      `  Phone    : ${this.phone}`,
      `  Age      : ${this.age}`,
      `  Password : ********`,
      `  Notebooks: ${this.notebooks.length}`,
    ].join("\n");
  }

  /** Prints the user's information to the console. */
  public displayInfo(): void {
    console.log(this.getInfo());
  }
}
