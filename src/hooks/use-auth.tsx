"use client";

import { useEffect, useCallback } from "react";
import { useAuthStore } from "@/lib/store/auth-store";
import { createClient } from "@/lib/supabase/client";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const refresh = useAuthStore((s) => s.refresh);
  const setUser = useAuthStore((s) => s.setUser);

  const handleRefresh = useCallback(async () => {
    await refresh();
  }, [refresh]);

  useEffect(() => {
    handleRefresh();

    const supabase = createClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [handleRefresh, setUser]);

  return <>{children}</>;
}
