import { act, renderHook, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useIsMobile } from "./use-mobile";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("useIsMobile", () => {
  it("runs with imported React hooks and updates on viewport changes", () => {
    let onChange: (() => void) | undefined;
    const removeEventListener = vi.fn();
    vi.spyOn(window, "matchMedia").mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn((_event, listener) => {
        if (typeof listener === "function") {
          onChange = () => listener.call(window, new Event("change"));
        }
      }),
      removeEventListener,
      dispatchEvent: vi.fn(() => true),
    }));
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(1024);

    const { result, unmount } = renderHook(() => useIsMobile());
    expect(result.current).toBe(false);

    vi.spyOn(window, "innerWidth", "get").mockReturnValue(600);
    act(() => onChange?.());
    expect(result.current).toBe(true);

    unmount();
    expect(removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });
});