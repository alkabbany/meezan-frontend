"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isLoggedIn } from "./auth";

/** Returns true once auth has been checked and the user is confirmed logged
 * in. Redirects to /login otherwise. Use to gate rendering of protected
 * page content until the check completes (avoids a flash of protected UI
 * before the redirect fires). */
export function useRequireAuth(): boolean {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login");
    } else {
      setReady(true);
    }
  }, [router]);

  return ready;
}
