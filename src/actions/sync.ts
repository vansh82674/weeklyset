"use server";
import { db } from "@/db";
import { workoutDays, exercises, setLogs } from "@/db/schema";
import { createClient } from "@/utils/supabase/server";
import { sql } from "drizzle-orm";
import { z } from "zod";

// Zod schemas for incoming client data
const workoutDaySchema = z.object({
    id: z.string().uuid(),
    day_name: z.string().min(1),
    order: z.number().int()
});

const exerciseSchema = z.object({
    id: z.string().uuid(),
    day_id: z.string().uuid(),
    exercise_name: z.string().min(1),
    is_warmup_enabled: z.boolean(),
    order: z.number().int()
});

const setLogSchema = z.object({
    id: z.string().uuid(),
    exercise_id: z.string().uuid(),
    set_number: z.number().int().min(1),
    weight: z.number().nullable(),
    reps: z.number().nullable(),
    unit: z.string(),
    completed_at: z.string()
});

const syncPayloadSchema = z.object({
    workoutDays: z.array(workoutDaySchema),
    exercises: z.array(exerciseSchema),
    setLogs: z.array(setLogSchema)
});

type SyncPayload = z.infer<typeof syncPayloadSchema>;

export async function syncWithCloud(payload: SyncPayload) {
    // 1. Authenticate the request! Never trust the client.
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        // 1.5 Zod Validation! Strip out any malicious extra fields
        const validatedPayload = syncPayloadSchema.parse(payload);

        // 2. Sync Workout Days
        if (validatedPayload.workoutDays.length > 0) {
            await db.insert(workoutDays).values(
                validatedPayload.workoutDays.map((d) => ({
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
        if (validatedPayload.exercises.length > 0) {
            await db.insert(exercises).values(
                validatedPayload.exercises.map((e) => ({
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
        if (validatedPayload.setLogs.length > 0) {
            await db.insert(setLogs).values(
                validatedPayload.setLogs.map((s) => ({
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
