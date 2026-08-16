"use client";

import { motion } from "framer-motion";
import { Dumbbell, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <main className="flex w-full max-w-md flex-col items-center justify-center text-center">
        
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.1 }}
          className="mb-8 flex h-24 w-24 items-center justify-center rounded-full bg-foreground text-background"
        >
          <Dumbbell size={48} />
        </motion.div>

        {/* Hero Text */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl">
            WeeklySet
          </h1>
          <p className="mb-8 text-lg text-[var(--color-text-secondary)]">
            The zero-latency, distraction-free workout tracker designed for the gym. 
            Focus on the lift, not the app.
          </p>
        </motion.div>

        {/* Call to Action */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="w-full space-y-4"
        >
          {/* Note: This button will eventually trigger Supabase OAuth */}
          <button
            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-foreground px-6 py-4 text-lg font-medium text-background transition-transform active:scale-95"
            onClick={() => alert("Supabase Google OAuth will be implemented here!")}
          >
            Continue with Google
            <ArrowRight className="transition-transform group-hover:translate-x-1" size={20} />
          </button>
          
          <p className="text-sm text-[var(--color-text-secondary)]">
            By continuing, you agree to our Terms of Service.
          </p>
        </motion.div>

      </main>
    </div>
  );
}
