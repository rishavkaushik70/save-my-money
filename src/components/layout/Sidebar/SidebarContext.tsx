"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useSyncExternalStore,
  type RefObject,
} from "react";

const STORAGE_KEY = "savemymoney-sidebar-collapsed";
const CHANGE_EVENT = "savemymoney-sidebar-collapsed-change";
const SIDEBAR_ID = "dashboard-desktop-sidebar";

let volatileCollapsed = false;

function readCollapsed(): boolean {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "true") return true;
    if (stored === "false") return false;
  } catch {
    return volatileCollapsed;
  }
  return volatileCollapsed;
}

function subscribeCollapsed(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(CHANGE_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(CHANGE_EVENT, onStoreChange);
  };
}

function getServerCollapsed(): boolean {
  return false;
}

function persistCollapsed(next: boolean) {
  volatileCollapsed = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, String(next));
  } catch {
    // Keep session toggle working if storage is restricted.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

type SidebarContextValue = {
  isCollapsed: boolean;
  sidebarId: string;
  collapseSidebar: () => void;
  openSidebar: () => void;
  collapseButtonRef: RefObject<HTMLButtonElement | null>;
  openButtonRef: RefObject<HTMLButtonElement | null>;
};

const SidebarContext = createContext<SidebarContextValue | null>(null);

export function SidebarProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const isCollapsed = useSyncExternalStore(
    subscribeCollapsed,
    readCollapsed,
    getServerCollapsed,
  );
  const collapseButtonRef = useRef<HTMLButtonElement | null>(null);
  const openButtonRef = useRef<HTMLButtonElement | null>(null);

  const collapseSidebar = useCallback(() => {
    persistCollapsed(true);
    window.requestAnimationFrame(() => {
      openButtonRef.current?.focus();
    });
  }, []);

  const openSidebar = useCallback(() => {
    persistCollapsed(false);
    window.requestAnimationFrame(() => {
      collapseButtonRef.current?.focus();
    });
  }, []);

  const value = useMemo<SidebarContextValue>(
    () => ({
      isCollapsed,
      sidebarId: SIDEBAR_ID,
      collapseSidebar,
      openSidebar,
      collapseButtonRef,
      openButtonRef,
    }),
    [isCollapsed, collapseSidebar, openSidebar],
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

const FALLBACK_SIDEBAR: SidebarContextValue = {
  isCollapsed: false,
  sidebarId: SIDEBAR_ID,
  collapseSidebar: () => {},
  openSidebar: () => {},
  collapseButtonRef: { current: null },
  openButtonRef: { current: null },
};

export function useSidebar(): SidebarContextValue {
  return useContext(SidebarContext) ?? FALLBACK_SIDEBAR;
}
