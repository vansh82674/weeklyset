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
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";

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

    const executeDeleteDay = async (dayId: string) => {
        // 1. Delete all child exercises first
        await db.exercises.where("day_id").equals(dayId).delete();
        // 2. Delete the day itself
        await db.workoutDays.delete(dayId);

        // 3. Clear the active day so the UI updates
        if (activeDayId === dayId) {
            setActiveDay("");
        }
        toast.success("Workout day deleted.");
    };

    const handleDeleteDay = (dayId: string, dayName: string) => {
        toast((t) => (
            <div className="flex flex-col gap-3 min-w-50">
                <span className="font-bold text-white text-base">Delete {dayName}?</span>
                <span className="text-zinc-400 text-sm">All exercises inside will be lost.</span>
                <div className="flex justify-end gap-2 mt-1">
                    <button onClick={() => toast.dismiss(t.id)} className="px-4 py-2 rounded-lg bg-border-subtle/50 hover:bg-(--color-border-subtle) text-sm transition-colors">Cancel</button>
                    <button onClick={() => { toast.dismiss(t.id); executeDeleteDay(dayId); }} className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white text-sm font-bold transition-colors">Delete</button>
                </div>
            </div>
        ), { duration: Infinity, id: 'delete-day' });
    };

    return (
        <div className="mx-auto max-w-md p-4 pt-4 pb-32">
            <Navbar />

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
                            className={`flex shrink-0 items-center overflow-hidden rounded-full transition-all duration-300 ${activeDayId === day.id
                                    ? "bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.3)] scale-105"
                                    : "glass-panel text-(--color-text-secondary) hover:text-(--color-foreground)"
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
                                    onClick={() => handleDeleteDay(day.id, day.day_name)}
                                    className="mr-2 rounded-full p-1 text-background/70 transition-colors hover:bg-background/20 hover:text-background"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </motion.div>
                    ))}
                </AnimatePresence>

                <AddDayModal userId={userId}>
                    <button className="shrink-0 rounded-full glass-panel px-4 py-2 font-bold text-blue-400 transition-colors hover:text-blue-300">
                        + Add Day
                    </button>
                </AddDayModal>
            </div>

            {/* 2. Dynamic Exercise List */}
            {exercises.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-(--color-text-secondary)">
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
            <div className="fixed bottom-28 left-0 right-0 z-30 flex justify-center px-6">
                <CompleteWorkoutButton />
            </div>
        </div>
    );
}
