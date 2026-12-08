import { test } from "node:test";
import assert from "node:assert/strict";
import { NoteBook, Note, User } from "../models";

const user = new User(1, "Alice", "alice@example.com", "alice123", "0100", 25);

test("addNote() creates a Note inside the notebook (composition)", () => {
  const nb = new NoteBook("Work");
  const n = nb.addNote("T1", "C1", user);
  assert.ok(n instanceof Note);
  assert.equal(nb.count, 1);
  assert.equal(nb.getNote(n.id), n);
  const n2 = nb.addNote("T2", "C2", user);
  assert.notEqual(n.id, n2.id, "ids are unique within a notebook");
});

test("removeNote() destroys the note", () => {
  const nb = new NoteBook("Work");
  const n = nb.addNote("T1", "C1", user);
  assert.equal(nb.removeNote(n.id), true);
  assert.equal(nb.count, 0);
  assert.equal(nb.getNote(n.id), undefined);
  assert.equal(nb.removeNote(n.id), false, "removing twice returns false");
});

test("The internal collection cannot be modified from outside", () => {
  const nb = new NoteBook("Work");
  nb.addNote("T1", "C1", user);
  const copy = nb.getNotes() as Note[];
  copy.pop();
  assert.equal(nb.count, 1);
});

test("clear() destroys every note of the notebook", () => {
  const nb = new NoteBook("Work");
  nb.addNote("T1", "C1", user);
  nb.addNote("T2", "C2", user);
  nb.clear();
  assert.equal(nb.count, 0);
});

test("updateNote, getNotesByAuthor and validation", () => {
  const nb = new NoteBook("Work");
  const bob = new User(2, "Bob", "bob@example.com", "bobpass", "0", 30);
  const n = nb.addNote("T1", "C1", user);
  nb.addNote("T2", "C2", bob);
  nb.updateNote(n.id, { content: "changed" });
  assert.equal(n.content, "changed");
  assert.throws(() => nb.updateNote(999, { title: "x" }));
  assert.equal(nb.getNotesByAuthor(bob.id).length, 1);
  assert.throws(() => new NoteBook(""));
  assert.notEqual(new NoteBook("A").id, new NoteBook("B").id);
});
