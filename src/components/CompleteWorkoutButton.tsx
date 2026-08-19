"use client";
import { useWorkoutStore } from "@/store/useWorkoutStore";
import { db } from "@/db/dexie";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";

export default function CompleteWorkoutButton() {
    const [isSaving, setIsSaving] = useState(false);

    // Pull our data directly from the global store
    const activeSets = useWorkoutStore((state) => state.activeSets);
    const clearActiveWorkout = useWorkoutStore((state) => state.clearActiveWorkout);
    const activeDayId = useWorkoutStore((state) => state.activeDayId);

    const handleComplete = async () => {
        setIsSaving(true);

        try {
            const now = new Date().toISOString();

            // Loop through all the exercises and sets in our Zustand store
            for (const [exerciseId, sets] of Object.entries(activeSets)) {
                for (let i = 0; i < sets.length; i++) {
                    const set = sets[i];

                    // Only save the set to the database if they actually typed a weight or rep!
                    const parsedWeight = set.weight === null ? null : Number(set.weight);
                    const parsedReps = set.reps === null ? null : Number(set.reps);

                    if (parsedWeight !== null || parsedReps !== null) {
                        await db.setLogs.add({
                            id: crypto.randomUUID(), // Generate a unique ID instantly
                            exercise_id: exerciseId,
                            set_number: i + 1,
                            weight: parsedWeight,
                            reps: parsedReps,
                            unit: 'kg',
                            completed_at: now,
                            sync_status: 'pending_insert', // This is the secret sauce for our background Sync Engine later!
                            updated_at: now
                        });
                    }
                }
            }

            // Update the workout day's last_completed_at timestamp for 7-day reset tracking
            if (activeDayId) {
                await db.workoutDays.update(activeDayId, {
                    last_completed_at: now,
                    updated_at: now,
                    sync_status: 'pending_update'
                });
            }

            // Success! Clear the screen so they are ready for the next workout.
            clearActiveWorkout();

            // Tell the background engine to push to the cloud!
            window.dispatchEvent(new Event('trigger-sync'));

            toast.success("Workout saved offline successfully!");
        } catch (error) {
            console.error("Failed to save to Dexie:", error);
            toast.error("Something went wrong saving your workout.");
        } finally {
            setIsSaving(false);
        }
    };

    const isWorkoutValid = () => {
        const allSets = Object.values(activeSets).flat();
        if (allSets.length === 0) return false;
        
        // Every set must have non-null, non-zero weight and reps
        return allSets.every((set) => 
            set.weight !== null && Number(set.weight) > 0 &&
            set.reps !== null && Number(set.reps) > 0
        );
    };

    return (
        <button
            onClick={handleComplete}
            disabled={isSaving || !isWorkoutValid()}
            className="flex w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-foreground py-4 text-lg font-bold text-background shadow-lg transition-all duration-100 ease-out active:scale-[0.97] disabled:opacity-50"
        >
            {isSaving ? <Loader2 className="animate-spin" /> : "Complete Workout"}
        </button>
    );
}
