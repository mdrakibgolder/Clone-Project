"use client";

import {
  GoogleAuthProvider,
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from "firebase/auth";
import {
  Timestamp,
  collection,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import { MediaItem } from "@/types/tmdb";

type MediaAction = {
  id: string;
  mediaId: number;
  mediaType: "movie" | "tv";
  title: string;
  posterPath: string | null;
  liked: boolean;
  saved: boolean;
  updatedAt: Timestamp | null;
};

type AppContextValue = {
  user: User | null;
  initializing: boolean;
  firebaseReady: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  actionMap: Record<string, MediaAction>;
  toggleLike: (item: MediaItem) => Promise<void>;
  toggleSave: (item: MediaItem) => Promise<void>;
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

function actionId(item: MediaItem) {
  return `${item.mediaType}-${item.id}`;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(Boolean(auth));
  const [actionMap, setActionMap] = useState<Record<string, MediaAction>>({});

  useEffect(() => {
    if (!auth) {
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setActionMap({});
      }
      setInitializing(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!db || !user) {
      return;
    }

    const actionsRef = collection(db, "users", user.uid, "mediaActions");
    const unsubscribe = onSnapshot(actionsRef, (snapshot) => {
      const nextMap: Record<string, MediaAction> = {};
      snapshot.forEach((document) => {
        const data = document.data();
        nextMap[document.id] = {
          id: document.id,
          mediaId: Number(data.mediaId),
          mediaType: data.mediaType,
          title: data.title,
          posterPath: data.posterPath ?? null,
          liked: Boolean(data.liked),
          saved: Boolean(data.saved),
          updatedAt: data.updatedAt ?? null,
        };
      });
      setActionMap(nextMap);
    });

    return unsubscribe;
  }, [user]);

  const signInWithGoogle = useCallback(async () => {
    if (!auth) {
      return;
    }

    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  }, []);

  const signOutUser = useCallback(async () => {
    if (!auth) {
      return;
    }

    await firebaseSignOut(auth);
  }, []);

  const updateAction = useCallback(
    async (item: MediaItem, field: "liked" | "saved") => {
      if (!db || !user) {
        return;
      }

      const id = actionId(item);
      const existing = actionMap[id];
      const docRef = doc(db, "users", user.uid, "mediaActions", id);

      await setDoc(
        docRef,
        {
          mediaId: item.id,
          mediaType: item.mediaType,
          title: item.title,
          posterPath: item.posterPath,
          liked: field === "liked" ? !existing?.liked : existing?.liked ?? false,
          saved: field === "saved" ? !existing?.saved : existing?.saved ?? false,
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );
    },
    [actionMap, user],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      user,
      initializing,
      firebaseReady: isFirebaseConfigured,
      signInWithGoogle,
      signOutUser,
      actionMap,
      toggleLike: (item) => updateAction(item, "liked"),
      toggleSave: (item) => updateAction(item, "saved"),
    }),
    [actionMap, initializing, signInWithGoogle, signOutUser, updateAction, user],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const context = useContext(AppContext);

  if (!context) {
    throw new Error("useAppContext must be used inside AppProvider");
  }

  return context;
}
