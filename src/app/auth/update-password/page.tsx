"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Loader2, LogIn, Save } from "lucide-react";
import Link from "next/link";
import { createBrowserClient } from "@/lib/supabase";
import { LogoMark } from "@/components/ui/Logo";

export default function UpdatePasswordPage() {
    const [isChecking, setIsChecking] = useState(true);
    const [hasSession, setHasSession] = useState(false);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const supabase = createBrowserClient();
        void supabase.auth.getSession().then(({ data }) => {
            setHasSession(Boolean(data.session));
            setIsChecking(false);
        });
    }, []);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);
        if (password.length < 8) {
            setError("Use at least 8 characters for your password.");
            return;
        }
        if (password !== confirmPassword) {
            setError("The passwords do not match.");
            return;
        }

        setIsSaving(true);
        try {
            const { error: updateError } = await createBrowserClient().auth.updateUser({ password });
            if (updateError) {
                setError(updateError.message);
                return;
            }
            setIsSaved(true);
        } catch {
            setError("Something went wrong. Request a new password setup link and try again.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <main className="min-h-screen flex items-center justify-center px-4 py-12 bg-background">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                className="w-full max-w-sm bg-card border border-border rounded-xl shadow-xl shadow-black/5 dark:shadow-black/40 overflow-hidden"
            >
                <div className="h-[2px] w-full ig-thread" />
                <div className="p-8">
                    <div className="flex flex-col mb-7">
                        <LogoMark className="w-9 h-9 mb-5" />
                        <h1 className="text-lg font-heading font-semibold tracking-tight text-foreground mb-1">
                            {isSaved ? "Password updated" : "Set your password"}
                        </h1>
                        <p className="text-[13px] text-muted-foreground">
                            {isSaved
                                ? "Your account is ready. Sign in with your email and new password."
                                : "Choose a password for your automation console account."}
                        </p>
                    </div>

                    {isChecking ? (
                        <div className="flex justify-center py-5"><Loader2 className="w-5 h-5 animate-spin" /></div>
                    ) : isSaved ? (
                        <Link
                            href="/"
                            className="flex items-center justify-center gap-2 w-full h-10 text-[13.5px] font-semibold bg-foreground text-background rounded-lg hover:opacity-90 transition-opacity"
                        >
                            <LogIn className="w-4 h-4" /> Sign in
                        </Link>
                    ) : !hasSession ? (
                        <div>
                            <p className="text-[12.5px] text-destructive font-medium mb-4">
                                This password link is missing or expired. Request a fresh one from the sign-in page.
                            </p>
                            <Link href="/" className="text-[13px] underline underline-offset-4">Back to sign in</Link>
                        </div>
                    ) : (
                        <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col space-y-3">
                            {error && <p className="text-[12.5px] text-destructive font-medium">{error}</p>}
                            <div>
                                <label className="micro-label block mb-1">New password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    value={password}
                                    onChange={(event) => setPassword(event.target.value)}
                                    className="w-full h-10 px-3 text-[13.5px] bg-background border border-border rounded-lg outline-none focus:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring/30 transition-colors"
                                />
                            </div>
                            <div>
                                <label className="micro-label block mb-1">Confirm password</label>
                                <input
                                    type="password"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    value={confirmPassword}
                                    onChange={(event) => setConfirmPassword(event.target.value)}
                                    className="w-full h-10 px-3 text-[13.5px] bg-background border border-border rounded-lg outline-none focus:border-foreground/30 focus-visible:ring-2 focus-visible:ring-ring/30 transition-colors"
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={isSaving}
                                className="flex items-center justify-center gap-2 w-full h-10 mt-1 text-[13.5px] font-semibold bg-foreground text-background rounded-lg hover:opacity-90 disabled:opacity-60 transition-opacity focus:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                            >
                                {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                {isSaving ? "Saving…" : "Save password"}
                            </button>
                        </form>
                    )}
                </div>
            </motion.div>
        </main>
    );
}
