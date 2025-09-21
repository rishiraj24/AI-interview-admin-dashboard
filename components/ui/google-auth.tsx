"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

export function GoogleAuthButton() {
  const router = useRouter();

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      console.log("Google user:", result.user);
      router.push("/dashboard");
    } catch (err) {
      console.error("Google Auth Error:", err);
    }
  };

  return (
    <button
      className="bg-blue-600 text-white px-4 py-2 rounded"
      onClick={handleGoogleLogin}
    >
      Sign in with Google
    </button>
  );
}
