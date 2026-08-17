"use client";
import { useWorkoutStore } from "@/store/useWorkoutStore";
import { db } from "@/db/dexie";
import { useState } from "react";
import { Loader2 } from "lucide-react";

export default function CompleteWorkoutButton() {
    const [isSaving, setIsSaving] = useState(false);

    // Pull our data directly from the global store
    const activeSets = useWorkoutStore((state) => state.activeSets);
    const clearActiveWorkout = useWorkoutStore((state) => state.clearActiveWorkout);

    const handleComplete = async () => {
        setIsSaving(true);

        try {
            // Loop through all the exercises and sets in our Zustand store
            for (const [exerciseId, sets] of Object.entries(activeSets)) {
                for (let i = 0; i < sets.length; i++) {
                    const set = sets[i];

                    // Only save the set to the database if they actually typed a weight or rep!
                    if (set && (set.weight !== null || set.reps !== null)) {
                        await db.setLogs.add({
                            id: crypto.randomUUID(), // Generate a unique ID instantly
                            exercise_id: exerciseId,
                            set_number: i + 1,
                            weight: set.weight,
                            reps: set.reps,
                            unit: 'kg',
                            completed_at: new Date().toISOString(),
                            sync_status: 'pending_insert' // This is the secret sauce for our background Sync Engine later!
                        });
                    }
                }
            }

            // Success! Clear the screen so they are ready for the next workout.
            clearActiveWorkout();
            alert("Workout saved offline successfully!");
        } catch (error) {
            console.error("Failed to save to Dexie:", error);
            alert("Something went wrong saving your workout.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <button
            onClick={handleComplete}
            // Disable the button if they haven't typed anything yet!
            disabled={isSaving || Object.keys(activeSets).length === 0}
            className="flex w-full max-w-sm items-center justify-center gap-2 rounded-2xl bg-foreground py-4 text-lg font-bold text-background shadow-lg transition-transform active:scale-95 disabled:opacity-50"
        >
            {isSaving ? <Loader2 className="animate-spin" /> : "Complete Workout"}
        </button>
    );
}
