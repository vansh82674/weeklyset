"use server";

import { db } from "@/db";
import { workoutDays, exercises, setLogs } from "@/db/schema";
import { createClient } from "@/utils/supabase/server";
import { eq, inArray } from "drizzle-orm";

export async function hydrateFromCloud() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: "Unauthorized" };
    }

    try {
        // Fetch all workout days for this user
        const userDays = await db.select().from(workoutDays).where(eq(workoutDays.userId, user.id));

        const dayIds = userDays.map(d => d.id);
        
        let userExercises: any[] = [];
        let userSetLogs: any[] = [];

        if (dayIds.length > 0) {
            // Fetch all exercises for these days
            userExercises = await db.select().from(exercises).where(inArray(exercises.dayId, dayIds));

            const exerciseIds = userExercises.map(e => e.id);

            if (exerciseIds.length > 0) {
                // Fetch all set logs for these exercises
                userSetLogs = await db.select().from(setLogs).where(inArray(setLogs.exerciseId, exerciseIds));
            }
        }

        return {
            success: true,
            data: {
                workoutDays: userDays.map(d => ({
                    ...d,
                    dayName: d.dayName,
                    lastCompletedAt: d.lastCompletedAt
                })),
                exercises: userExercises,
                setLogs: userSetLogs
            }
        };

    } catch (error: any) {
        console.error("Hydration Failed:", error);
        return { success: false, error: error.message };
    }
}
