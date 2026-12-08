import { test } from "node:test";
import assert from "node:assert/strict";
import { User, NoteBook } from "../models";

const makeUser = (age = 25) => new User(1, "Alice", "alice@example.com", "alice123", "0100", age);

test("User stores public data and hides the password", () => {
  const u = makeUser();
  assert.equal(u.id, 1);
  assert.equal(u.name, "Alice");
  assert.equal(u.email, "alice@example.com");
  assert.equal(u.getPhone(), "0100");
  assert.equal(u.checkPassword("alice123"), true);
  assert.equal(u.checkPassword("wrong"), false);
  assert.ok(!u.getInfo().includes("alice123"), "password must not be printed");
});

test("User age must be between 18 and 60 (inclusive)", () => {
  assert.doesNotThrow(() => makeUser(18));
  assert.doesNotThrow(() => makeUser(60));
  assert.throws(() => makeUser(17), RangeError);
  assert.throws(() => makeUser(61), RangeError);
  assert.throws(() => makeUser(25.5), RangeError);
  const u = makeUser();
  assert.throws(() => { u.age = 70; }, RangeError);
  assert.equal(u.age, 25, "invalid assignment must not change the age");
});

test("User validates email, name, id and password", () => {
  assert.throws(() => new User(1, "A", "bad-email", "secret1", "0", 20));
  assert.throws(() => new User(1, "  ", "a@b.com", "secret1", "0", 20));
  assert.throws(() => new User(0, "A", "a@b.com", "secret1", "0", 20));
  assert.throws(() => new User(1, "A", "a@b.com", "123", "0", 20));
});

test("changePassword requires the old password", () => {
  const u = makeUser();
  assert.throws(() => u.changePassword("wrong", "newpass1"));
  u.changePassword("alice123", "newpass1");
  assert.equal(u.checkPassword("newpass1"), true);
});

test("displayInfo() prints the user's information", (t) => {
  const logs: string[] = [];
  t.mock.method(console, "log", (msg: string) => logs.push(msg));
  makeUser().displayInfo();
  assert.equal(logs.length, 1);
  for (const part of ["Alice", "alice@example.com", "0100", "25", "User"]) {
    assert.ok(logs[0].includes(part), `missing ${part}`);
  }
});

test("Aggregation: a user owns multiple notebooks that live independently", () => {
  const u = makeUser();
  const a = new NoteBook("A");
  const b = new NoteBook("B");
  b.addNote("t", "c", u);
  u.addNotebook(a);
  u.addNotebook(b);
  assert.equal(u.getNotebooks().length, 2);
  assert.throws(() => u.addNotebook(a), "duplicate notebook is rejected");

  const removed = u.removeNotebook(b.id);
  assert.equal(removed, b);
  assert.equal(u.getNotebooks().length, 1);
  assert.equal(b.count, 1, "notebook survives after being detached from the user");
  assert.equal(u.removeNotebook(9999), undefined);

  const other = new User(2, "Bob", "bob@example.com", "bobpass", "0", 30);
  other.addNotebook(a);
  assert.ok(other.getNotebooks().includes(a), "same notebook can be shared by users");
});
