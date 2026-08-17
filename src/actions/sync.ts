"use server";
import { db } from "@/db";
import { workoutDays, exercises, setLogs } from "@/db/schema";
import { createClient } from "@/utils/supabase/server";
import { sql } from "drizzle-orm";

// Define the shape of the data the client will send us
interface SyncPayload {
    workoutDays: any[];
    exercises: any[];
    setLogs: any[];
}

export async function syncWithCloud(payload: SyncPayload) {
    // 1. Authenticate the request! Never trust the client.
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        // 2. Sync Workout Days
        if (payload.workoutDays.length > 0) {
            await db.insert(workoutDays).values(
                payload.workoutDays.map((d) => ({
                    id: d.id,
                    userId: user.id, // We force the userId to the authenticated user for security!
                    dayName: d.day_name,
                    order: d.order,
                }))
            ).onConflictDoUpdate({
                target: workoutDays.id,
                set: { dayName: sql`EXCLUDED.day_name`, order: sql`EXCLUDED."order"` }
            });
        }

        // 3. Sync Exercises
        if (payload.exercises.length > 0) {
            await db.insert(exercises).values(
                payload.exercises.map((e) => ({
                    id: e.id,
                    dayId: e.day_id,
                    exerciseName: e.exercise_name,
                    isWarmupEnabled: e.is_warmup_enabled,
                    order: e.order,
                }))
            ).onConflictDoUpdate({
                target: exercises.id,
                set: { exerciseName: sql`EXCLUDED.exercise_name`, order: sql`EXCLUDED."order"` }
            });
        }

        // 4. Sync Set Logs
        if (payload.setLogs.length > 0) {
            await db.insert(setLogs).values(
                payload.setLogs.map((s) => ({
                    id: s.id,
                    exerciseId: s.exercise_id,
                    setNumber: s.set_number,
                    weight: s.weight,
                    reps: s.reps,
                    unit: s.unit,
                    completedAt: new Date(s.completed_at),
                }))
            ).onConflictDoUpdate({
                target: setLogs.id,
                set: { weight: sql`EXCLUDED.weight`, reps: sql`EXCLUDED.reps` }
            });
        }

        return { success: true };
    } catch (error: any) {
        console.error("Cloud Sync Failed:", error);
        return { success: false, error: error.message };
    }
}
