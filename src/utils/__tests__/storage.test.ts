import { beforeEach, describe, expect, it } from "vitest";
import {
  clearAll,
  getItem,
  getJSON,
  isStorageAvailable,
  removeItem,
  setItem,
  setJSON,
  STORAGE_KEYS,
} from "../storage";

describe("storage utilities", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("reads, writes, and removes string keys safely", () => {
    expect(isStorageAvailable()).toBe(true);
    setItem(STORAGE_KEYS.accessToken, "tok-123");
    expect(getItem(STORAGE_KEYS.accessToken)).toBe("tok-123");

    removeItem(STORAGE_KEYS.accessToken);
    expect(getItem(STORAGE_KEYS.accessToken)).toBeNull();
  });

  it("handles JSON serialization and corrupt payloads", () => {
    setJSON("prefs", { remember: true, count: 3 });
    expect(getJSON<{ remember: boolean; count: number }>("prefs")).toEqual({
      remember: true,
      count: 3,
    });

    setItem("bad_json", "{broken");
    expect(getJSON("bad_json")).toBeNull();

    clearAll();
    expect(getJSON("prefs")).toBeNull();
  });
});
