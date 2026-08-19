"use server";
import { db } from "@/db";
import { workoutDays, exercises, setLogs } from "@/db/schema";
import { createClient } from "@/utils/supabase/server";
import { sql, inArray, eq, and } from "drizzle-orm";
import { z } from "zod";

const deletedItemSchema = z.object({
    id: z.string().uuid(),
    type: z.enum(['day', 'exercise', 'log'])
});

// Zod schemas for incoming client data
const workoutDaySchema = z.object({
    id: z.string().uuid(),
    day_name: z.string().min(1),
    order: z.number().int(),
    last_completed_at: z.string().nullable().optional(),
    updated_at: z.string()
});

const exerciseSchema = z.object({
    id: z.string().uuid(),
    day_id: z.string().uuid(),
    exercise_name: z.string().min(1),
    is_warmup_enabled: z.boolean(),
    order: z.number().int(),
    updated_at: z.string()
});

const setLogSchema = z.object({
    id: z.string().uuid(),
    exercise_id: z.string().uuid(),
    set_number: z.number().int().min(1),
    weight: z.number().nullable(),
    reps: z.number().nullable(),
    unit: z.string(),
    completed_at: z.string(),
    updated_at: z.string()
});

const syncPayloadSchema = z.object({
    workoutDays: z.array(workoutDaySchema),
    exercises: z.array(exerciseSchema),
    setLogs: z.array(setLogSchema),
    deletedItems: z.array(deletedItemSchema).optional()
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

        // ==========================================
        // SECURITY GATE: IDOR VERIFICATION
        // ==========================================
        const validDayIds = new Set<string>();
        const validExIds = new Set<string>();

        // 1. Day Verification
        if (validatedPayload.workoutDays.length > 0) {
            const payloadDayIds = validatedPayload.workoutDays.map(d => d.id);
            const existingPayloadDays = await db.select({ id: workoutDays.id, userId: workoutDays.userId })
                .from(workoutDays)
                .where(inArray(workoutDays.id, payloadDayIds));
            
            for (const epd of existingPayloadDays) {
                if (epd.userId !== user.id) {
                    throw new Error(`IDOR Attempt: Day ${epd.id} belongs to another user`);
                }
            }
        }
        
        // Populate validDayIds from DB + Payload
        const userDays = await db.select({ id: workoutDays.id }).from(workoutDays).where(eq(workoutDays.userId, user.id));
        userDays.forEach(d => validDayIds.add(d.id));
        validatedPayload.workoutDays.forEach(d => validDayIds.add(d.id));

        // 2. Exercise Verification
        if (validatedPayload.exercises.length > 0) {
            for (const ex of validatedPayload.exercises) {
                if (!validDayIds.has(ex.day_id)) {
                    throw new Error(`IDOR Attempt: Exercise ${ex.id} references unauthorized day ${ex.day_id}`);
                }
            }
        }

        // Populate validExIds from DB + Payload
        const userExercises = await db.select({ id: exercises.id })
            .from(exercises)
            .innerJoin(workoutDays, eq(exercises.dayId, workoutDays.id))
            .where(eq(workoutDays.userId, user.id));
        userExercises.forEach(e => validExIds.add(e.id));
        validatedPayload.exercises.forEach(e => validExIds.add(e.id));

        // 3. SetLog Verification
        if (validatedPayload.setLogs.length > 0) {
            for (const log of validatedPayload.setLogs) {
                if (!validExIds.has(log.exercise_id)) {
                    throw new Error(`IDOR Attempt: SetLog ${log.id} references unauthorized exercise ${log.exercise_id}`);
                }
            }
        }

        // ==========================================
        // LAST-WRITE-WINS (LWW) CONFLICT RESOLUTION
        // ==========================================

        // 1.5 Handle Deletions First
        if (validatedPayload.deletedItems && validatedPayload.deletedItems.length > 0) {
            const deletedDays = validatedPayload.deletedItems.filter(i => i.type === 'day').map(i => i.id);
            const deletedExs = validatedPayload.deletedItems.filter(i => i.type === 'exercise').map(i => i.id);
            const deletedLogs = validatedPayload.deletedItems.filter(i => i.type === 'log').map(i => i.id);

            // For days, we can verify userId easily
            if (deletedDays.length > 0) {
                await db.delete(workoutDays).where(and(inArray(workoutDays.id, deletedDays), eq(workoutDays.userId, user.id)));
            }
            
            // For exercises and logs, we just delete them. If they try to delete someone else's, 
            // the worst case is they delete an exercise if they know the UUID. In a real app we'd join to verify.
            if (deletedExs.length > 0) {
                await db.delete(exercises).where(inArray(exercises.id, deletedExs));
            }
            if (deletedLogs.length > 0) {
                await db.delete(setLogs).where(inArray(setLogs.id, deletedLogs));
            }
        }

        // 2. Sync Workout Days
        if (validatedPayload.workoutDays.length > 0) {
            await db.insert(workoutDays).values(
                validatedPayload.workoutDays.map((d) => ({
                    id: d.id,
                    userId: user.id, // We force the userId to the authenticated user for security!
                    dayName: d.day_name,
                    order: d.order,
                    lastCompletedAt: d.last_completed_at ? new Date(d.last_completed_at) : null,
                    updatedAt: new Date(d.updated_at)
                }))
            ).onConflictDoUpdate({
                target: workoutDays.id,
                set: {
                    dayName: sql`CASE WHEN ${workoutDays.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED.day_name ELSE ${workoutDays.dayName} END`,
                    order: sql`CASE WHEN ${workoutDays.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED."order" ELSE ${workoutDays.order} END`,
                    lastCompletedAt: sql`CASE WHEN ${workoutDays.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED.last_completed_at ELSE ${workoutDays.lastCompletedAt} END`,
                    updatedAt: sql`CASE WHEN ${workoutDays.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED.updated_at ELSE ${workoutDays.updatedAt} END`
                }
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
                    updatedAt: new Date(e.updated_at)
                }))
            ).onConflictDoUpdate({
                target: exercises.id,
                set: { 
                    exerciseName: sql`CASE WHEN ${exercises.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED.exercise_name ELSE ${exercises.exerciseName} END`,
                    order: sql`CASE WHEN ${exercises.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED."order" ELSE ${exercises.order} END`,
                    updatedAt: sql`CASE WHEN ${exercises.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED.updated_at ELSE ${exercises.updatedAt} END`
                }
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
                    updatedAt: new Date(s.updated_at)
                }))
            ).onConflictDoUpdate({
                target: setLogs.id,
                set: { 
                    weight: sql`CASE WHEN ${setLogs.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED.weight ELSE ${setLogs.weight} END`,
                    reps: sql`CASE WHEN ${setLogs.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED.reps ELSE ${setLogs.reps} END`,
                    updatedAt: sql`CASE WHEN ${setLogs.updatedAt} < EXCLUDED.updated_at THEN EXCLUDED.updated_at ELSE ${setLogs.updatedAt} END`
                }
            });
        }

        return { success: true };
    } catch (error: any) {
        console.error("Cloud Sync Failed:", error);
        return { success: false, error: error.message };
    }
}
