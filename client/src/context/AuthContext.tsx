import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, ApiError, getStoredToken, setStoredToken } from '../lib/api';
import type { ActivityDay, User } from '../types';

export interface ActiveCourseShortcut {
  title: string;
  slug: string;
}

interface AuthContextValue {
  user: User | null;
  booting: boolean;
  activeCourse: ActiveCourseShortcut | null;
  setActiveCourse: (course: ActiveCourseShortcut | null) => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  syncUserStats: (stats: {
    streakDays: number;
    lastActiveDate: string | null;
    activityLog: ActivityDay[];
    heatmap: ActivityDay[];
  }) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [booting, setBooting] = useState<boolean>(true);
  const [activeCourse, setActiveCourse] = useState<ActiveCourseShortcut | null>(null);

  const refreshUser = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setActiveCourse(null);
      setBooting(false);
      return;
    }

    try {
      const [{ user: fetched }, dash] = await Promise.all([
        api.getMe(),
        api.getMyEnrollments().catch(() => null),
      ]);
      setUser(fetched);
      if (dash?.resumeCourse) {
        setActiveCourse({ title: dash.resumeCourse.title, slug: dash.resumeCourse.slug });
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setStoredToken(null);
        setUser(null);
        setActiveCourse(null);
      }
    } finally {
      setBooting(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    const { token, user: loggedIn } = await api.login({ email, password });
    setStoredToken(token);
    setUser(loggedIn);
    const dash = await api.getMyEnrollments().catch(() => null);
    if (dash?.resumeCourse) {
      setActiveCourse({ title: dash.resumeCourse.title, slug: dash.resumeCourse.slug });
    }
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const { token, user: created } = await api.register({ name, email, password });
    setStoredToken(token);
    setUser(created);
    setActiveCourse(null);
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setActiveCourse(null);
  }, []);

  const syncUserStats = useCallback(
    (stats: {
      streakDays: number;
      lastActiveDate: string | null;
      activityLog: ActivityDay[];
      heatmap: ActivityDay[];
    }) => {
      setUser((prev) =>
        prev
          ? {
              ...prev,
              streakDays: stats.streakDays,
              lastActiveDate: stats.lastActiveDate,
              activityLog: stats.activityLog,
              heatmap: stats.heatmap,
            }
          : null
      );
    },
    []
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        booting,
        activeCourse,
        setActiveCourse,
        login,
        register,
        logout,
        refreshUser,
        syncUserStats,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
