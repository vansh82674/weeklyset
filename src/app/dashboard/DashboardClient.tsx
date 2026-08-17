"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/dexie";
import { useWorkoutStore } from "@/store/useWorkoutStore";
import ExerciseCard from "@/components/ExerciseCard";
import CompleteWorkoutButton from "@/components/CompleteWorkoutButton";
import { useEffect } from "react";
import AddDayModal from "@/components/AddDayModal";
import AddExerciseModal from "@/components/AddExerciseModal";
import { AnimatePresence, motion } from "framer-motion";
import { Trash2 } from "lucide-react";

export default function DashboardClient({ userId }: { userId: string }) {
    const activeDayId = useWorkoutStore((state) => state.activeDayId);
    const setActiveDay = useWorkoutStore((state) => state.setActiveDay);

    const days = useLiveQuery(() => db.workoutDays.where("user_id").equals(userId).toArray(), [userId]) || [];
    const exercises = useLiveQuery(
        () => activeDayId ? db.exercises.where("day_id").equals(activeDayId).toArray() : [],
        [activeDayId]
    ) || [];

    useEffect(() => {
        if (days.length > 0 && !activeDayId) {
            setActiveDay(days[0].id);
        }
    }, [days, activeDayId, setActiveDay]);

    const handleDeleteDay = async (dayId: string) => {
        if (confirm("Delete this workout day and all its exercises?")) {
            // 1. Delete all child exercises first
            await db.exercises.where("day_id").equals(dayId).delete();
            // 2. Delete the day itself
            await db.workoutDays.delete(dayId);

            // 3. Clear the active day so the UI updates
            if (activeDayId === dayId) {
                setActiveDay("");
            }
        }
    };

    return (
        <main className="flex flex-col gap-6 p-6">

            {/* 1. Days Navigation */}
            <div className="flex gap-2 overflow-x-auto pb-2">
                <AnimatePresence mode="popLayout">
                    {days.map((day) => (
                        <motion.div
                            key={day.id}
                            layout
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.8 }}
                            className={`flex shrink-0 items-center overflow-hidden rounded-full transition-colors ${activeDayId === day.id
                                    ? "bg-foreground text-background"
                                    : "bg-[var(--color-border-subtle)]/20 text-foreground"
                                }`}
                        >
                            <button
                                onClick={() => setActiveDay(day.id)}
                                className="px-4 py-2 font-bold"
                            >
                                {day.day_name}
                            </button>

                            {/* Show a delete button ONLY on the active day */}
                            {activeDayId === day.id && (
                                <button
                                    onClick={() => handleDeleteDay(day.id)}
                                    className="mr-2 rounded-full p-1 text-background/70 transition-colors hover:bg-background/20 hover:text-background"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                <AddDayModal userId={userId}>
                    <button className="shrink-0 rounded-full bg-blue-600/20 px-4 py-2 font-bold text-blue-500 transition-colors hover:bg-blue-600/30">
                        + Add Day
                    </button>
                </AddDayModal>
            </div>

            {/* 2. Dynamic Exercise List */}
            {exercises.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-[var(--color-text-secondary)]">
                    <p className="mb-6">No exercises found for this day.</p>
                    {activeDayId && <AddExerciseModal dayId={activeDayId} />}
                </div>
            ) : (
                <div className="flex flex-col gap-6 pb-12">
                    <AnimatePresence mode="popLayout">
                        {exercises.map((ex) => (
                            <ExerciseCard key={ex.id} exerciseId={ex.id} exerciseName={ex.exercise_name} />
                        ))}
                    </AnimatePresence>

                    {activeDayId && <AddExerciseModal dayId={activeDayId} />}
                </div>
            )}

            {/* FAB */}
            <div className="fixed bottom-6 left-0 right-0 z-10 flex justify-center px-6">
                <CompleteWorkoutButton />
            </div>
        </main>
    );
}
