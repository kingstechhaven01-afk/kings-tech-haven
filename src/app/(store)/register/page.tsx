import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";

export const metadata: Metadata = { title: "Create account", robots: { index: false } };

export default function RegisterPage() {
  return <AuthShell title="Create your account" subtitle="It takes less than a minute."><Suspense><AuthForm mode="register" /></Suspense></AuthShell>;
}
