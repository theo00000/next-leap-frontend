"use client";

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import { createDemoProfile, type StudentProfile } from "./model";
import { browserStudentDemoAdapter, type StudentDemoAdapter, type StudentDemoRecord } from "./storage";

type StudentDemoContextValue = {
  hydrated: boolean;
  active: boolean;
  profile: StudentProfile;
  savedIds: readonly string[];
  startDemo(): void;
  saveProfile(profile: StudentProfile): void;
  toggleSaved(id: string): void;
  removeSaved(id: string): void;
  exitDemo(): void;
};

type DemoSnapshot = {
  hydrated: boolean;
  record: StudentDemoRecord | null;
};

const serverSnapshot: DemoSnapshot = { hydrated: false, record: null };
const guestProfile = createDemoProfile();
const noSavedOpportunities: readonly string[] = [];
const StudentDemoContext = createContext<StudentDemoContextValue | null>(null);

function createDemoStore(adapter: StudentDemoAdapter) {
  let snapshot = serverSnapshot;
  const listeners = new Set<() => void>();

  function getSnapshot() {
    if (!snapshot.hydrated) snapshot = { hydrated: true, record: adapter.load() };
    return snapshot;
  }

  function publish(record: StudentDemoRecord | null) {
    snapshot = { hydrated: true, record };
    listeners.forEach((listener) => listener());
  }

  function write(record: StudentDemoRecord) {
    adapter.save(record);
    publish(record);
  }

  return {
    getSnapshot,
    subscribe(listener: () => void) {
      listeners.add(listener);
      const unsubscribe = adapter.subscribe?.(() => publish(adapter.load()));

      return () => {
        listeners.delete(listener);
        unsubscribe?.();
      };
    },
    startDemo() {
      if (getSnapshot().record) return;
      write({ profile: createDemoProfile(), savedIds: [] });
    },
    saveProfile(profile: StudentProfile) {
      const { record } = getSnapshot();
      if (record) write({ ...record, profile });
    },
    toggleSaved(id: string) {
      const { record } = getSnapshot();
      if (!record || !id) return;

      const savedIds = record.savedIds.includes(id)
        ? record.savedIds.filter((savedId) => savedId !== id)
        : [...record.savedIds, id];

      write({ ...record, savedIds });
    },
    removeSaved(id: string) {
      const { record } = getSnapshot();
      if (!record?.savedIds.includes(id)) return;
      write({ ...record, savedIds: record.savedIds.filter((savedId) => savedId !== id) });
    },
    exitDemo() {
      adapter.clear();
      publish(null);
    },
  };
}

export function StudentDemoProvider({
  children,
  adapter = browserStudentDemoAdapter,
}: {
  children: ReactNode;
  adapter?: StudentDemoAdapter;
}) {
  const [store] = useState(() => createDemoStore(adapter));
  const { hydrated, record } = useSyncExternalStore(store.subscribe, store.getSnapshot, () => serverSnapshot);
  const value: StudentDemoContextValue = {
    hydrated,
    active: record !== null,
    profile: record?.profile ?? guestProfile,
    savedIds: record?.savedIds ?? noSavedOpportunities,
    startDemo: store.startDemo,
    saveProfile: store.saveProfile,
    toggleSaved: store.toggleSaved,
    removeSaved: store.removeSaved,
    exitDemo: store.exitDemo,
  };

  return <StudentDemoContext.Provider value={value}>{children}</StudentDemoContext.Provider>;
}

export function useStudentDemo() {
  const demo = useContext(StudentDemoContext);
  if (!demo) throw new Error("useStudentDemo must be used within StudentDemoProvider");
  return demo;
}
