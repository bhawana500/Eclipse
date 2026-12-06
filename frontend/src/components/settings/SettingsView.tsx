"use client";

import { useEffect } from "react";

import ChangePasswordForm from "@/components/forms/ChangePasswordForm";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import authService from "@/services/auth.service";
import { useAuthStore } from "@/store/auth.store";
import { getInitials } from "@/lib/utils";

const formatDate = (value?: string) =>
    value
        ? new Date(value).toLocaleDateString(undefined, {
              year: "numeric",
              month: "long",
              day: "numeric",
          })
        : "—";

export default function SettingsView() {
    const { user } = useAuth();

    // The login response has no date_joined, so pull the full profile from /me
    useEffect(() => {
        authService
            .me()
            .then((profile) => useAuthStore.getState().setUser(profile))
            .catch(() => {
                // Keep showing what we already have
            });
    }, []);

    const profileRows = [
        { label: "First name", value: user?.first_name || "—" },
        { label: "Last name", value: user?.last_name || "—" },
        { label: "Username", value: user?.username },
        { label: "Email", value: user?.email },
        { label: "Member since", value: formatDate(user?.date_joined) },
    ];

    return (
        <>
            <PageHeader title="Settings" description="Manage your profile and account security." />

            <div className="space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Profile</CardTitle>
                        <CardDescription>Your account details.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="mb-6 flex items-center gap-4">
                            <div className="flex size-14 items-center justify-center rounded-full bg-primary text-lg font-semibold text-primary-foreground">
                                {getInitials(user?.first_name, user?.last_name, user?.username)}
                            </div>
                            <div className="min-w-0">
                                <p className="truncate font-medium">
                                    {[user?.first_name, user?.last_name].filter(Boolean).join(" ") || user?.username}
                                </p>
                                <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
                            </div>
                        </div>

                        <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
                            {profileRows.map(({ label, value }) => (
                                <div key={label} className="min-w-0">
                                    <dt className="text-muted-foreground">{label}</dt>
                                    <dd className="truncate font-medium">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Password</CardTitle>
                        <CardDescription>
                            Use at least 8 characters with an uppercase letter, a lowercase letter, and a number.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ChangePasswordForm />
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
