"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

/** Shared sign-out flow: clear the Better Auth session, then refresh server data. */
export function useSignOut() {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  const signOut = async () => {
    if (signingOut) return false;

    setSigningOut(true);
    const { error } = await authClient.signOut();
    setSigningOut(false);

    if (error) {
      toast.error(error.message || "Could not sign you out.");
      return false;
    }

    toast.success("Signed out successfully.");
    router.push("/");
    router.refresh();
    return true;
  };

  return { signOut, signingOut };
}
