import { test } from "node:test";
import assert from "node:assert/strict";
import { Note, User, DEFAULT_PREVIEW_LENGTH } from "../models";

const author = new User(5, "Mona", "mona@example.com", "monapass", "0105", 30);

test("Note holds id, title, content and author reference (association)", () => {
  const n = new Note(1, "Title", "Body", author);
  assert.equal(n.id, 1);
  assert.equal(n.title, "Title");
  assert.equal(n.content, "Body");
  assert.equal(n.author, author, "note references the same User object");
  assert.equal(n.userId, 5);
});

test("Note requires an author and a title", () => {
  assert.throws(() => new Note(1, "T", "B", undefined as unknown as User));
  assert.throws(() => new Note(1, "   ", "B", author));
});

test("preview() returns a short preview of the content", () => {
  const long = "a".repeat(100);
  const n = new Note(1, "T", long, author);
  assert.equal(n.preview(), "a".repeat(DEFAULT_PREVIEW_LENGTH) + "...");
  assert.equal(n.preview(5), "aaaaa...");
  assert.equal(new Note(2, "T", "short", author).preview(), "short");
  assert.equal(new Note(3, "T", "   ", author).preview(), "(empty note)");
  assert.equal(new Note(4, "T", "line1\n\n  line2", author).preview(), "line1 line2");
  assert.throws(() => n.preview(0), RangeError);
});

test("The author lives independently of the note", () => {
  let n: Note | undefined = new Note(1, "T", "B", author);
  n = undefined;
  assert.equal(n, undefined);
  assert.equal(author.name, "Mona");
});
