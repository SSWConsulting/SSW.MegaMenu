import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NavMenuGroup } from "../types/megamenu";
import { useMenuItems } from "./useMenuItems";

const hostMenu: NavMenuGroup[] = [{ name: "Host menu", url: "/host" }];
const apiMenu: NavMenuGroup[] = [{ name: "API menu", url: "/api" }];

const apiResponse = { json: async () => ({ menuGroups: apiMenu }) };

const fetchMock = vi.fn();

// Lets a fetch that has already been answered reach the hook's state
const flushFetch = () => act(async () => {});

beforeEach(() => {
  fetchMock.mockReset().mockResolvedValue(apiResponse);
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useMenuItems", () => {
  it("fetches the menu when the host doesn't supply one", async () => {
    const { result } = renderHook(() => useMenuItems());

    expect(result.current.menuItems).toEqual([]);
    await waitFor(() => expect(result.current.menuItems).toEqual(apiMenu));
  });

  it("replaces the host's menu with the fetched one by default", async () => {
    const { result } = renderHook(() => useMenuItems(hostMenu));

    expect(result.current.menuItems).toEqual(hostMenu);
    await waitFor(() => expect(result.current.menuItems).toEqual(apiMenu));
  });

  it("keeps the host's menu and never fetches when refreshMenu is false", async () => {
    const { result } = renderHook(() => useMenuItems(hostMenu, false));
    await flushFetch();

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.menuItems).toEqual(hostMenu);
  });

  it("still fetches when refreshMenu is false but the host's menu is empty", async () => {
    const { result } = renderHook(() => useMenuItems([], false));

    await waitFor(() => expect(result.current.menuItems).toEqual(apiMenu));
  });

  it("keeps a host menu that arrives while the fetch is in flight", async () => {
    let answerFetch: (response: typeof apiResponse) => void = () => {};
    fetchMock.mockReturnValue(
      new Promise((resolve) => {
        answerFetch = resolve;
      }),
    );

    const { result, rerender } = renderHook(
      ({ menu }: { menu?: NavMenuGroup[] }) => useMenuItems(menu, false),
      { initialProps: { menu: undefined as NavMenuGroup[] | undefined } },
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);

    rerender({ menu: hostMenu });
    answerFetch(apiResponse);
    await flushFetch();

    expect(result.current.menuItems).toEqual(hostMenu);
  });
});
