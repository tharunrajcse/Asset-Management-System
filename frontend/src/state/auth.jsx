import React, { createContext, useContext, useMemo, useState } from "react";

const AuthCtx = createContext(null);

const LS_KEY = "ait_auth";

function safeJsonParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const initial = safeJsonParse(localStorage.getItem(LS_KEY)) ?? null;
  const [auth, setAuth] = useState(initial);

  const value = useMemo(() => {
    return {
      token: auth?.token ?? null,
      user: auth?.user ?? null,
      isAuthed: Boolean(auth?.token),
      setAuth(next) {
        setAuth(next);
        if (next) localStorage.setItem(LS_KEY, JSON.stringify(next));
        else localStorage.removeItem(LS_KEY);
      },
      logout() {
        setAuth(null);
        localStorage.removeItem(LS_KEY);
      },
    };
  }, [auth]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

