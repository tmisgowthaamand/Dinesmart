"use client";

import React from "react";
import Link from "next/link";
import { User, Mail, Shield } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  const { user, loading, logout } = useAuth();

  if (loading) return <div className="p-12 text-center text-sm">Loading...</div>;

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-sm text-gray-600">Please sign in to view your profile.</p>
        <Link href="/login" className="mt-4 inline-block">
          <Button>Sign In</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>My Profile</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="flex items-center gap-3">
            <User className="h-4 w-4 text-primary" />
            <span className="font-semibold text-secondary">{user.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-primary" />
            <span className="text-gray-600">{user.email}</span>
          </div>
          <div className="flex items-center gap-3">
            <Shield className="h-4 w-4 text-primary" />
            <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-primary">
              {user.role}
            </span>
          </div>
          <div className="pt-3">
            <Button variant="outline" onClick={logout}>
              Sign Out
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
