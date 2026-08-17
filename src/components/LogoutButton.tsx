"use client";

import { LogOut, Loader2 } from "lucide-react";
import { db } from "@/db/dexie";
import { createClient } from "@/utils/supabase/client";
import { syncWithCloud } from "@/actions/sync";
import { useState } from "react";
import toast from "react-hot-toast";

export default function LogoutButton() {
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const supabase = createClient();

    const executeLogout = async () => {
        setIsLoggingOut(true);
        try {
            // Force a final sync to ensure nothing is lost!
            const pendingDays = await db.workoutDays.where('sync_status').equals('pending_insert').toArray();
            const pendingExercises = await db.exercises.where('sync_status').equals('pending_insert').toArray();
            const pendingLogs = await db.setLogs.where('sync_status').equals('pending_insert').toArray();
            
            if (pendingDays.length > 0 || pendingExercises.length > 0 || pendingLogs.length > 0) {
                toast.loading("Syncing remaining data...", { id: "logout-sync" });
                await syncWithCloud({ workoutDays: pendingDays, exercises: pendingExercises, setLogs: pendingLogs });
                toast.success("All data synced!", { id: "logout-sync" });
            }

            // Wipe IndexedDB entirely to protect user privacy
            await db.delete();
            
            // Clear hydration flags
            localStorage.clear();
            
            // Sign out from Supabase
            await supabase.auth.signOut();
            
            // Reload the window to clear memory and force redirect to /login
            window.location.href = "/login";
        } catch (e: any) {
            toast.error("Error logging out: " + e.message);
            setIsLoggingOut(false);
        }
    };

    const handleLogout = async () => {
        if (!navigator.onLine) {
            toast.error("You must be online to securely log out.");
            return;
        }

        toast((t) => (
            <div className="flex flex-col gap-3 min-w-[200px]">
                <span className="font-bold text-white text-base">Log out securely?</span>
                <span className="text-zinc-400 text-sm">We'll sync any offline data first.</span>
                <div className="flex justify-end gap-2 mt-1">
                    <button onClick={() => toast.dismiss(t.id)} className="px-4 py-2 rounded-lg bg-[var(--color-border-subtle)]/50 hover:bg-[var(--color-border-subtle)] text-sm transition-colors">Cancel</button>
                    <button onClick={() => { toast.dismiss(t.id); executeLogout(); }} className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white text-sm font-bold transition-colors">Log out</button>
                </div>
            </div>
        ), { duration: Infinity, id: 'logout-confirm' });
    };

    return (
        <button 
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex items-center text-[var(--color-text-secondary)] transition-colors hover:text-red-500 disabled:opacity-50"
            title="Secure Logout"
        >
            {isLoggingOut ? <Loader2 size={24} className="animate-spin" /> : <LogOut size={24} />}
        </button>
    );
}
