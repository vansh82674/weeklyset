"use client";
import { useEffect } from "react";
import { db } from "@/db/dexie";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function ResetEngine() {
    const pathname = usePathname();
    const supabase = createClient();

    useEffect(() => {
        // Only run on dashboard pages, not on login/public pages
        if (pathname === '/' || pathname === '/login' || pathname.startsWith('/auth')) {
            return;
        }

        const runResetCheck = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (!user) return;

                const now = new Date();
                const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

                // Find workout days that were completed 7+ days ago
                const daysToReset = await db.workoutDays
                    .where('user_id')
                    .equals(user.id)
                    .and(day => day.last_completed_at !== null && new Date(day.last_completed_at) <= sevenDaysAgo)
                    .toArray();

                if (daysToReset.length === 0) {
                    return; // Nothing to reset
                }

                console.log(`[ResetEngine] Found ${daysToReset.length} workout day(s) due for 7-day reset`);

                for (const day of daysToReset) {
                    // Get all exercises for this day
                    const exercises = await db.exercises.where('day_id').equals(day.id).toArray();
                    const exerciseIds = exercises.map(e => e.id);

                    if (exerciseIds.length > 0) {
                        // Delete all set logs for these exercises (this clears weight/reps data)
                        const deletedCount = await db.setLogs.where('exercise_id').anyOf(exerciseIds).delete();
                        console.log(`[ResetEngine] Cleared ${deletedCount} set logs for day "${day.day_name}"`);
                    }

                    // Reset the last_completed_at so this day can be completed again
                    await db.workoutDays.update(day.id, {
                        last_completed_at: null,
                        updated_at: new Date().toISOString(),
                        sync_status: 'pending_update'
                    });

                    console.log(`[ResetEngine] Reset day "${day.day_name}" for next week`);
                }

                // Trigger a sync to push the reset to the cloud
                window.dispatchEvent(new Event('trigger-sync'));

            } catch (error) {
                console.error("[ResetEngine] Error during reset check:", error);
            }
        };

        runResetCheck();
    }, [pathname]);

    // This component renders nothing - it's just a side-effect runner
    return null;
}