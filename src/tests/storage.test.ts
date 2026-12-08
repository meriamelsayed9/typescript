import { test } from "node:test";
import assert from "node:assert/strict";
import { Storage, User } from "../models";

test("Storage<number> add / remove / getAll", () => {
  const s = new Storage<number>();
  s.addItem(1);
  s.addItem(2);
  s.addItem(3);
  assert.deepEqual(s.getAllItems(), [1, 2, 3]);
  assert.equal(s.removeItem(2), 2);
  assert.deepEqual(s.getAllItems(), [1, 3]);
  assert.equal(s.removeItem(42), undefined);
  assert.equal(s.size, 2);
});

test("Storage<string> works with strings", () => {
  const s = new Storage<string>();
  s.addItem("a");
  s.addItem("b");
  s.removeItem("a");
  assert.deepEqual(s.getAllItems(), ["b"]);
});

test("Storage<User> works with objects and predicates", () => {
  const s = new Storage<User>();
  const a = new User(1, "A", "a@example.com", "secret1", "0", 20);
  const b = new User(2, "B", "b@example.com", "secret2", "0", 30);
  s.addItem(a);
  s.addItem(b);
  assert.equal(s.findItem((u) => u.id === 2), b);
  assert.equal(s.removeItem((u) => u.id === 1), a);
  assert.deepEqual(s.getAllItems(), [b]);
});

test("getAllItems returns a copy; clear empties the storage", () => {
  const s = new Storage<number>();
  s.addItem(1);
  s.getAllItems().push(99);
  assert.deepEqual(s.getAllItems(), [1]);
  s.clear();
  assert.equal(s.size, 0);
});
