import { User, Admin, NoteBook, Note, Storage } from "./models";

function section(title: string): void {
  console.log(`\n========== ${title} ==========`);
}

function main(): void {
  section("1. User (base class) + displayInfo()");
  const alice = new User(1, "Alice Ahmed", "alice@example.com", "alice123", "01000000001", 25);
  const bob = new User(2, "Bob Hassan", "bob@example.com", "bobpass1", "01000000002", 34);
  alice.displayInfo();
  console.log("Password check (correct):", alice.checkPassword("alice123"));
  console.log("Password check (wrong)  :", alice.checkPassword("nope"));

  console.log("\nAge validation (must be 18-60):");
  try {
    new User(99, "Too Young", "young@example.com", "secret12", "01000000099", 15);
  } catch (err) {
    console.log("  Rejected ->", (err as Error).message);
  }
  try {
    alice.age = 61;
  } catch (err) {
    console.log("  Rejected ->", (err as Error).message);
  }

  section("2. Admin (inheritance)");
  const admin = new Admin(3, "Sara Admin", "admin@example.com", "admin123", "01000000003", 40);
  console.log("admin instanceof User :", admin instanceof User);
  console.log("admin instanceof Admin:", admin instanceof Admin);

  section("4. NoteBook (composition) - notes are created inside the notebook");
  const work = new NoteBook("Work");
  const personal = new NoteBook("Personal");
  const n1 = work.addNote("Sprint plan", "Finish the TypeScript OOP assignment and draw the UML class diagram before Friday.", alice);
  const n2 = work.addNote("Meeting", "Weekly sync with the team at 10 AM.", bob);
  work.addNote("Ideas", "Use generics for a reusable storage layer.", alice);
  personal.addNote("Groceries", "Milk, eggs, bread, coffee, apples and rice.", alice);
  work.display();
  personal.display();

  section("3. Note.preview() + 6. Association (Note -> User author)");
  console.log("Preview :", n1.preview());
  console.log("Preview (15 chars):", n1.preview(15));
  console.log(`Author of note #${n2.id}: ${n2.author.name} (userId=${n2.userId})`);

  section("5. Aggregation (User owns multiple NoteBooks)");
  alice.addNotebook(work);
  alice.addNotebook(personal);
  bob.addNotebook(work); // the same notebook can be shared: it is not owned exclusively
  console.log(`${alice.name} owns: ${alice.getNotebooks().map((nb) => nb.name).join(", ")}`);
  console.log(`${bob.name} owns: ${bob.getNotebooks().map((nb) => nb.name).join(", ")}`);
  const detached = alice.removeNotebook(personal.id);
  console.log(`Removed "${detached?.name}" from ${alice.name}; notebook still exists with ${personal.count} note(s).`);
  alice.displayInfo();

  section("2b. Admin manages notes");
  const viewed = admin.manageNote(work, n2.id, "view") as Note;
  console.log("Viewed  :", viewed.toString());
  admin.manageNote(work, n2.id, "update", { content: "Weekly sync moved to 11 AM in room B." });
  console.log("Updated :", work.getNote(n2.id)?.toString());
  admin.manageNote(work, n1.id, "delete");
  console.log(`Deleted note #${n1.id}; it exists in notebook? ${work.getNote(n1.id) !== undefined}`);
  const removedCount = admin.deleteNotesByUser(work, alice.id);
  console.log(`Deleted ${removedCount} remaining note(s) written by ${alice.name}.`);
  work.display();
  console.log("Admin action log:");
  admin.getActionLog().forEach((entry) => console.log("  *", entry));
  admin.displayInfo();

  section("7. Generic Storage<T>");
  const userStorage = new Storage<User>();
  userStorage.addItem(alice);
  userStorage.addItem(bob);
  userStorage.addItem(admin);
  console.log("Users   :", userStorage.getAllItems().map((u) => `${u.name} (${u.getRole()})`).join(", "));
  userStorage.removeItem((u) => u.id === bob.id);
  console.log("After removing Bob:", userStorage.getAllItems().map((u) => u.name).join(", "));

  const noteStorage = new Storage<Note>();
  personal.getNotes().forEach((n) => noteStorage.addItem(n));
  console.log("Notes   :", noteStorage.getAllItems().map((n) => n.title).join(", "));

  const tagStorage = new Storage<string>();
  ["urgent", "school", "ideas"].forEach((t) => tagStorage.addItem(t));
  tagStorage.removeItem("school");
  console.log("Tags    :", tagStorage.getAllItems().join(", "));

  const numberStorage = new Storage<number>();
  [10, 20, 30].forEach((n) => numberStorage.addItem(n));
  numberStorage.removeItem(20);
  console.log("Numbers :", numberStorage.getAllItems().join(", "));

  console.log("\nDemo finished successfully.");
}

main();
