import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * FE-P05 / F-15: thứ tự ưu tiên biến môi trường của `src/api/client/base.ts`.
 * Gọi `vi.resetModules()` + import động để base.ts được eval lại với env mới.
 */
async function importBase(): Promise<
  typeof import("@/api/client/base")
> {
  vi.resetModules();

  return import("@/api/client/base");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("API_ROOT_URL — ưu tiên biến môi trường (FE-4)", () => {
  it("cả hai biến có → NEXT_PUBLIC_API_BASE_URL thắng", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://base.example.com");
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://old.example.com");

    const { API_ROOT_URL } = await importBase();

    expect(API_ROOT_URL).toBe("https://base.example.com");
  });

  it("chỉ có biến cũ → fallback NEXT_PUBLIC_API_URL kèm cảnh báo deprecated", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", undefined);
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://old.example.com");
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const { API_ROOT_URL } = await importBase();

    expect(API_ROOT_URL).toBe("https://old.example.com");
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(String(warnSpy.mock.calls[0][0])).toContain(
      "NEXT_PUBLIC_API_BASE_URL"
    );
  });

  it("không cấu hình → mặc định http://localhost:8080", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", undefined);
    vi.stubEnv("NEXT_PUBLIC_API_URL", undefined);
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});

    const { API_ROOT_URL } = await importBase();

    expect(API_ROOT_URL).toBe("http://localhost:8080");
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it("cắt dấu / cuối kể cả nhiều dấu", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://base.example.com///");
    vi.stubEnv("NEXT_PUBLIC_API_URL", undefined);

    const { API_ROOT_URL, API_BASE_URL } = await importBase();

    expect(API_ROOT_URL).toBe("https://base.example.com");
    expect(API_BASE_URL).toBe(API_ROOT_URL);
  });

  it("biến cũ có dấu / cuối → vẫn cắt", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", undefined);
    vi.stubEnv("NEXT_PUBLIC_API_URL", "https://old.example.com/");

    const { API_ROOT_URL } = await importBase();

    expect(API_ROOT_URL).toBe("https://old.example.com");
  });
});
