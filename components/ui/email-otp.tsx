"use client";

import { useEffect, useState } from "react";
import {
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useRouter } from "next/navigation";

const actionCodeSettings = {
  url: "http://localhost:3000", // Replace with your production URL
  handleCodeInApp: true,
};

export function EmailOTP() {
  const [email, setEmail] = useState("");
  const router = useRouter();

  const sendLink = async () => {
    try {
      await sendSignInLinkToEmail(auth, email, actionCodeSettings);
      window.localStorage.setItem("emailForSignIn", email);
      alert("Magic link sent to your email.");
    } catch (err) {
      console.error("Send OTP Error:", err);
    }
  };

  useEffect(() => {
    const checkLink = async () => {
      if (isSignInWithEmailLink(auth, window.location.href)) {
        let storedEmail = window.localStorage.getItem("emailForSignIn");
        if (!storedEmail) {
          storedEmail = window.prompt("Confirm your email:");
        }

        try {
          const result = await signInWithEmailLink(auth, storedEmail!, window.location.href);
          window.localStorage.removeItem("emailForSignIn");
          console.log("Signed in via OTP:", result.user);
          router.push("/dashboard");
        } catch (err) {
          console.error("Sign in with link failed:", err);
        }
      }
    };

    checkLink();
  }, []);

  return (
    <div className="space-y-2">
      <input
        type="email"
        placeholder="Enter email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="border p-2 rounded w-full"
      />
      <button
        onClick={sendLink}
        className="bg-green-600 text-white px-4 py-2 rounded"
      >
        Send OTP Link
      </button>
    </div>
  );
}
