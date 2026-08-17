"use client";

import { useState, useMemo, FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Dumbbell, ArrowRight, Loader2, Mail, Lock } from "lucide-react";
import { createClient } from "@/utils/supabase/client";
import { z } from "zod";
import toast from "react-hot-toast";

const emailSchema = z.string().email("Please enter a valid email address.");

export default function LoginPage() {
    const [isSignUp, setIsSignUp] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const supabase = createClient();

    // Password Strength Logic
    const strength = useMemo(() => {
        if (!password) return { score: 0, label: "", color: "transparent", bg: "transparent", borderColor: "var(--border)" };
        let score = 0;
        if (password.length >= 8) score += 1;
        if (/[a-z]/.test(password)) score += 1;
        if (/[A-Z]/.test(password)) score += 1;
        if (/\d/.test(password)) score += 1;
        if (/[^a-zA-Z\d]/.test(password)) score += 1;

        if (score <= 2) return { score, label: "Weak", color: "text-red-500", bg: "bg-red-500/10", borderColor: "border-red-500/50" };
        if (score === 3) return { score, label: "Good", color: "text-yellow-500", bg: "bg-yellow-500/10", borderColor: "border-yellow-500/50" };
        return { score, label: "Strong", color: "text-green-500", bg: "bg-green-500/10", borderColor: "border-green-500/50" };
    }, [password]);

    const handleEmailAuth = async (e: FormEvent) => {
        e.preventDefault();

        // Zod Email Validation
        const emailValidation = emailSchema.safeParse(email);
        if (!emailValidation.success) {
            toast.error(emailValidation.error.issues[0].message);
            return;
        }

        if (isSignUp && strength.score <= 2) {
            toast.error("Please choose a stronger password.");
            return;
        }

        setIsLoading(true);

        if (isSignUp) {
            const { error } = await supabase.auth.signUp({
                email,
                password,
                options: { emailRedirectTo: `${window.location.origin}/auth/callback` }
            });
            if (error) toast.error(error.message);
            else toast.success("Success! Check your email for a confirmation link.");
        } else {
            const { error } = await supabase.auth.signInWithPassword({ email, password });
            if (error) toast.error(error.message);
            else window.location.href = "/dashboard";
        }
        setIsLoading(false);
    };

    const handleGoogleLogin = async () => {
        setIsLoading(true);
        await supabase.auth.signInWithOAuth({
            provider: "google",
            options: { redirectTo: `${window.location.origin}/auth/callback` },
        });
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center p-6 relative overflow-hidden">
            <main className="flex w-full max-w-sm flex-col items-center z-10">
                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.6 }}
                    className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl glass-panel text-white shadow-[0_0_30px_rgba(255,255,255,0.1)]"
                >
                    <Dumbbell size={32} />
                </motion.div>

                <motion.h1
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    className="mb-2 text-3xl font-bold tracking-tight text-white"
                >
                    {isSignUp ? "Create Account" : "Welcome Back"}
                </motion.h1>
                <motion.p
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.6, delay: 0.1 }}
                    className="text-zinc-400 mb-8"
                >
                    {isSignUp ? "Start your fitness journey today." : "Log in to continue your progress."}
                </motion.p>

                <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ type: "spring", bounce: 0, duration: 0.6, delay: 0.2 }}
                    className="w-full space-y-4"
                >
                    <form onSubmit={handleEmailAuth} className="flex flex-col gap-4">
                        {/* Email Input */}
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
                                <Mail size={20} />
                            </div>
                            <input
                                type="email"
                                placeholder="Email address"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full rounded-2xl glass-panel pl-12 pr-4 py-4 text-lg text-white outline-none transition-all focus:border-white focus:bg-white/5"
                                required
                            />
                        </div>

                        {/* Password Input */}
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-zinc-500">
                                <Lock size={20} />
                            </div>
                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={`w-full rounded-2xl glass-panel pl-12 pr-24 py-4 text-lg text-white outline-none transition-all focus:bg-white/5 ${password ? strength.borderColor : 'focus:border-white'}`}
                                required
                            />
                            
                            {/* Animated Strength Meter */}
                            <AnimatePresence>
                                {password && (
                                    <motion.div
                                        initial={{ opacity: 0, x: 10 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 10 }}
                                        className="absolute inset-y-0 right-3 flex items-center pointer-events-none"
                                    >
                                        <div className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${strength.bg} ${strength.color} border ${strength.borderColor} backdrop-blur-md`}>
                                            {strength.label}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-white text-black px-6 py-4 text-lg font-bold transition-all duration-100 ease-out active:scale-[0.97] disabled:opacity-70 hover:shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                        >
                            {isLoading ? <Loader2 className="animate-spin" size={20} /> : (isSignUp ? "Sign Up" : "Sign In")}
                            {!isLoading && <ArrowRight className="transition-transform group-hover:translate-x-1" size={20} />}
                        </button>
                    </form>

                    <div className="relative flex items-center py-2">
                        <div className="grow border-t border-white/10"></div>
                        <span className="mx-4 text-sm text-zinc-500">or</span>
                        <div className="grow border-t border-white/10"></div>
                    </div>

                    <button
                        onClick={handleGoogleLogin}
                        disabled={isLoading}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl glass-panel px-6 py-4 text-lg font-medium text-white transition-all duration-100 ease-out active:scale-[0.97] disabled:opacity-70 hover:bg-white/5"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Continue with Google
                    </button>

                    <p className="text-center text-sm text-zinc-500 pt-4">
                        {isSignUp ? "Already have an account?" : "Don't have an account?"}{" "}
                        <button
                            type="button"
                            onClick={() => setIsSignUp(!isSignUp)}
                            className="text-white font-medium hover:underline outline-none"
                        >
                            {isSignUp ? "Sign In" : "Sign Up"}
                        </button>
                    </p>
                </motion.div>
            </main>
        </div>
    );
}
