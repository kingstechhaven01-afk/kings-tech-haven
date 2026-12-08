import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function LoginPage() {
  return <AuthShell title="Welcome back" subtitle="Sign in to track orders, see your wishlist and check out faster."><Suspense><AuthForm mode="login" /></Suspense></AuthShell>;
}
