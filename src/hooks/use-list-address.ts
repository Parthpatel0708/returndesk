import { useSyncExternalStore } from "react";

const KEY = "list-address";
const neverChanges = () => () => {};

/** Called by the list, so other pages can lead back to the same search, filters and page. */
export function rememberListAddress(address: string) {
  sessionStorage.setItem(KEY, address);
}

/** Where the agent left the list in this browser tab, or the plain list. */
export function useListAddress() {
  return useSyncExternalStore(
    neverChanges,
    () => sessionStorage.getItem(KEY) ?? "/",
    () => "/",
  );
}
