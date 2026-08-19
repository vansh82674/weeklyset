"use client";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/dexie";
import { useWorkoutStore } from "@/store/useWorkoutStore";
import ExerciseCard from "@/components/ExerciseCard";
import CompleteWorkoutButton from "@/components/CompleteWorkoutButton";
import { useEffect, useState } from "react";
import AddDayModal from "@/components/AddDayModal";
import AddExerciseModal from "@/components/AddExerciseModal";
import { AnimatePresence, motion, Reorder } from "framer-motion";
import { Trash2, ChevronDown } from "lucide-react";
import toast from "react-hot-toast";
import Navbar from "@/components/Navbar";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";

export default function DashboardClient({ userId }: { userId: string }) {
    const activeDayId = useWorkoutStore((state) => state.activeDayId);
    const setActiveDay = useWorkoutStore((state) => state.setActiveDay);

    const days = useLiveQuery(() => db.workoutDays.where("user_id").equals(userId).toArray(), [userId]) || [];
    const exercises = useLiveQuery(
        () => activeDayId ? db.exercises.where("day_id").equals(activeDayId).toArray() : [],
        [activeDayId]
    ) || [];

    const [items, setItems] = useState<typeof exercises>([]);

    useEffect(() => {
        setItems([...exercises].sort((a, b) => a.order - b.order));
    }, [exercises]);

    const handleReorder = async (newOrder: typeof exercises) => {
        setItems(newOrder);

        const updates = newOrder.map((ex, index) => ({
            key: ex.id,
            changes: { order: index, sync_status: 'pending_update' as const, updated_at: new Date().toISOString() }
        }));

        await db.exercises.bulkUpdate(updates);
        window.dispatchEvent(new Event('trigger-sync'));
    };

    const isHydrating = useWorkoutStore((state) => state.isHydrating);

    useEffect(() => {
        if (days.length > 0 && !activeDayId) {
            setActiveDay(days[0].id);
        }
    }, [days, activeDayId, setActiveDay]);

    const executeDeleteDay = async (dayId: string) => {
        // 1. Find all exercises and logs to queue their deletions
        const exIds = await db.exercises.where("day_id").equals(dayId).primaryKeys();
        const logIds = await db.setLogs.where("exercise_id").anyOf(exIds).primaryKeys();

        // 2. Queue for sync
        const deletedRecords: { id: string, type: 'log' | 'exercise' | 'day' }[] = [
            ...logIds.map((id: string) => ({ id, type: 'log' as const })),
            ...exIds.map((id: string) => ({ id, type: 'exercise' as const })),
            { id: dayId, type: 'day' as const }
        ];
        await db.deletedItems.bulkAdd(deletedRecords);

        // 3. Delete locally
        await db.setLogs.where("exercise_id").anyOf(exIds).delete();
        await db.exercises.where("day_id").equals(dayId).delete();
        await db.workoutDays.delete(dayId);

        // 4. Clear the active day so the UI updates
        if (activeDayId === dayId) {
            setActiveDay("");
        }
        window.dispatchEvent(new Event('trigger-sync'));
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

    if (isHydrating) {
        return (
            <div className="mx-auto max-w-md p-4 pt-4 pb-32 animate-pulse">
                <Navbar />

                {/* Skeleton Days Navigation */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-10 w-24 shrink-0 rounded-full bg-foreground/10" />
                    ))}
                </div>

                {/* Skeleton Exercise List */}
                <div className="flex flex-col gap-6 pb-12 mt-6">
                    {[1, 2].map((i) => (
                        <div key={i} className="h-40 w-full rounded-3xl bg-foreground/5 glass-panel" />
                    ))}
                </div>

                {/* Skeleton FAB */}
            <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-0 right-0 z-40 flex justify-center bg-background border-t border-border-subtle py-4 px-6 shadow-[0_-10px_40px_rgba(0,0,0,0.1)] pointer-events-none">
                <div className="h-14 w-full max-w-sm rounded-2xl bg-foreground/10" />
            </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-md p-4 pt-4 pb-40">
            <Navbar />

            {/* 1. Days Dropdown Navigation */}
            <div className="flex items-center justify-between mb-6 px-2">
                <DropdownMenu.Root>
                    <DropdownMenu.Trigger className="flex items-center gap-2 text-3xl font-bold hover:opacity-80 transition-opacity outline-none">
                        {days.find(d => d.id === activeDayId)?.day_name || "Select Day"} <ChevronDown size={28} />
                    </DropdownMenu.Trigger>

                    <DropdownMenu.Portal>
                        <DropdownMenu.Content className="z-50 min-w-55 rounded-2xl glass-panel p-2 shadow-2xl bg-background/95 backdrop-blur-xl border border-border-subtle" align="start" sideOffset={8}>
                            {days.map((day: any) => (
                                <DropdownMenu.Item
                                    key={day.id}
                                    onSelect={() => setActiveDay(day.id)}
                                    className={`flex items-center justify-between rounded-xl px-4 py-3 outline-none cursor-pointer transition-colors ${activeDayId === day.id ? "bg-white/10 font-bold" : "hover:bg-white/5"}`}
                                >
                                    <span className="truncate">{day.day_name}</span>
                                    {activeDayId === day.id && (
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleDeleteDay(day.id, day.day_name);
                                            }}
                                            className="text-red-400 hover:text-red-300 hover:bg-red-500/10 p-1.5 rounded-full ml-4 transition-colors"
                                            title="Delete Day"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    )}
                                </DropdownMenu.Item>
                            ))}

                            <DropdownMenu.Separator className="h-px bg-border/50 my-2" />

                            <AddDayModal userId={userId}>
                                <DropdownMenu.Item onSelect={(e) => e.preventDefault()} className="flex items-center justify-center px-4 py-3 rounded-xl outline-none cursor-pointer hover:bg-white/5 text-blue-400 transition-colors font-bold">
                                    + Add New Day
                                </DropdownMenu.Item>
                            </AddDayModal>
                        </DropdownMenu.Content>
                    </DropdownMenu.Portal>
                </DropdownMenu.Root>
            </div>

            {/* 2. Dynamic Exercise List */}
            {exercises.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-(--color-text-secondary)">
                    <p className="mb-6">No exercises found for this day.</p>
                    {activeDayId && <AddExerciseModal dayId={activeDayId} />}
                </div>
            ) : (
                <div className="flex flex-col gap-6 pb-12">
                    <Reorder.Group axis="y" values={items} onReorder={handleReorder} className="flex flex-col gap-6">
                        <AnimatePresence mode="popLayout">
                            {items.map((ex: any) => (
                                <ExerciseCard key={ex.id} exercise={ex} />
                            ))}
                        </AnimatePresence>
                    </Reorder.Group>

                    {activeDayId && <AddExerciseModal dayId={activeDayId} />}
                </div>
            )}

            {/* FAB Container with Solid Background to prevent bleed-through */}
            <div className="fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] left-0 right-0 z-40 flex justify-center bg-background border-t border-border-subtle py-4 px-6 shadow-[0_-10px_40px_rgba(0,0,0,0.1)]">
                <div className="w-full max-w-sm flex justify-center">
                    <CompleteWorkoutButton />
                </div>
            </div>
        </div>
    );
}
