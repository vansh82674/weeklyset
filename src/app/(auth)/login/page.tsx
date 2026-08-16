"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Dumbbell, ArrowRight, Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

export default function LoginPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    // We use the browser client here because this is a "use client" component
    const supabase = createClient();

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
            },
        });
    };

    const handleEmailLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            alert(error.message);
            setIsLoading(false);
        } else {
            window.location.href = "/dashboard";
        }
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-6">
            <main className="flex w-full max-w-sm flex-col items-center text-center">
                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 200, damping: 20 }}
                    className="mb-8 flex h-16 w-16 items-center justify-center rounded-full bg-foreground text-background"
                >
                    <Dumbbell size={32} />
                </motion.div>

                <motion.h1
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="mb-8 text-3xl font-bold tracking-tight"
                >
                    Welcome Back
                </motion.h1>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.1 }}
                    className="w-full space-y-4"
                >
                    {/* Google OAuth Button */}
                    <button
                        onClick={handleGoogleLogin}
                        disabled={isLoading}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-foreground px-6 py-4 text-lg font-medium text-background transition-transform active:scale-95 disabled:opacity-70"
                    >
                        {isLoading ? <Loader2 className="animate-spin" size={20} /> : "Continue with Google"}
                    </button>

                    {/* Divider */}
                    <div className="relative flex items-center py-4">
                        <div className="flex-grow border-t border-[var(--color-border-subtle)]"></div>
                        <span className="mx-4 text-sm text-[var(--color-text-secondary)]">or</span>
                        <div className="flex-grow border-t border-[var(--color-border-subtle)]"></div>
                    </div>

                    {/* Email / Password Form */}
                    <form onSubmit={handleEmailLogin} className="flex flex-col gap-4">
                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-transparent px-4 py-4 text-lg outline-none focus:border-foreground"
                            required
                        />
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-transparent px-4 py-4 text-lg outline-none focus:border-foreground"
                            required
                        />
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--color-border-subtle)] px-6 py-4 text-lg font-medium transition-transform active:scale-95 disabled:opacity-70"
                        >
                            Sign In
                            <ArrowRight className="transition-transform group-hover:translate-x-1" size={20} />
                        </button>
                    </form>
                </motion.div>
            </main>
        </div>
    );
}
