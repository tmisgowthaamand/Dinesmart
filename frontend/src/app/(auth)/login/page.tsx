"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast("Signed in successfully");
      router.push("/");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Sign in failed", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <Card className="w-full max-w-md rounded-2xl border-orange-100 shadow-md">
        <CardHeader className="space-y-2 pb-4 pt-7 text-center">
          <Link href="/" className="mx-auto inline-flex items-center justify-center gap-2.5">
            <img src="/logo.svg" alt="DineSmart" className="h-10 w-10" />
            <span className="font-display text-2xl font-bold text-secondary">
              Dine<span className="text-primary">Smart</span>
            </span>
          </Link>
          <CardTitle className="font-display text-xl">Sign in to your account</CardTitle>
          <p className="text-xs text-gray-500">
            Welcome back — enter your email and password to continue.
          </p>
        </CardHeader>

        <CardContent className="px-7 pb-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                Email Address
              </label>
              <Input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-11 rounded-xl"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-gray-700">
                Password
              </label>
              <Input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-11 rounded-xl"
              />
            </div>

            <Button type="submit" size="lg" className="mt-2 w-full rounded-xl" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <p className="mt-6 border-t border-orange-100 pt-5 text-center text-xs text-gray-600">
            New to DineSmart?{" "}
            <Link href="/register" className="font-semibold text-primary hover:underline">
              Create a customer account
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
