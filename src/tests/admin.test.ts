import { test } from "node:test";
import assert from "node:assert/strict";
import { Admin, User, NoteBook, Note } from "../models";

const setup = () => {
  const admin = new Admin(9, "Root", "root@example.com", "rootpass", "0199", 45);
  const user = new User(1, "Alice", "alice@example.com", "alice123", "0100", 25);
  const nb = new NoteBook("Work");
  const n1 = nb.addNote("First", "first content", user);
  const n2 = nb.addNote("Second", "second content", user);
  return { admin, user, nb, n1, n2 };
};

test("Admin inherits from User", () => {
  const { admin } = setup();
  assert.ok(admin instanceof User);
  assert.ok(admin instanceof Admin);
  assert.equal(admin.getRole(), "Admin");
  assert.equal(admin.checkPassword("rootpass"), true);
  assert.throws(() => new Admin(10, "Kid", "k@example.com", "kidpass", "0", 16), RangeError);
  assert.ok(admin.getInfo().includes("[Admin]"));
});

test("Admin can view, update and delete any user's note", () => {
  const { admin, nb, n1, n2 } = setup();
  assert.equal(admin.manageNote(nb, n1.id, "view"), n1);

  const updated = admin.manageNote(nb, n1.id, "update", { title: "Edited", content: "new body" }) as Note;
  assert.equal(updated.title, "Edited");
  assert.equal(updated.content, "new body");

  assert.equal(admin.manageNote(nb, n2.id, "delete"), true);
  assert.equal(nb.getNote(n2.id), undefined);
  assert.equal(nb.count, 1);
  assert.equal(admin.getActionLog().length, 3);
});

test("Admin management handles errors", () => {
  const { admin, nb, n1 } = setup();
  assert.throws(() => admin.manageNote(nb, 999, "view"));
  assert.throws(() => admin.manageNote(nb, n1.id, "update"));
});

test("Admin can delete all notes of a given user", () => {
  const { admin, user, nb } = setup();
  const other = new User(2, "Bob", "bob@example.com", "bobpass", "0", 30);
  nb.addNote("Bob's", "keep me", other);
  assert.equal(admin.deleteNotesByUser(nb, user.id), 2);
  assert.equal(nb.count, 1);
  assert.equal(nb.getNotes()[0].author, other);
});
