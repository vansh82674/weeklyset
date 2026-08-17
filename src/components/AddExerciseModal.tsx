"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { db } from "@/db/dexie";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function AddExerciseModal({ dayId }: { dayId: string }) {
    const [open, setOpen] = useState(false);
    const [exerciseName, setExerciseName] = useState("");

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!exerciseName.trim()) return;

        try {
            const exercises = await db.exercises.where("day_id").equals(dayId).toArray();
            const nextOrder = exercises.length > 0 ? Math.max(...exercises.map(ex => ex.order)) + 1 : 0;

            await db.exercises.add({
                id: crypto.randomUUID(),
                day_id: dayId,
                exercise_name: exerciseName.trim(),
                is_warmup_enabled: false,
                order: nextOrder,
                sync_status: 'pending_insert',
                updated_at: new Date().toISOString()
            });
            window.dispatchEvent(new Event('trigger-sync'));
            setOpen(false);
            setExerciseName("");
        } catch (error) {
            console.error("Failed to add exercise:", error);
        }
    };

    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild>
                <button className="flex w-full items-center justify-center rounded-2xl border-2 border-dashed border-(--color-border-subtle) py-6 text-lg font-bold text-(--color-text-secondary) transition-colors hover:border-foreground hover:text-foreground">
                    + Add Exercise
                </button>
            </Dialog.Trigger>

            <AnimatePresence>
                {open && (
                    <Dialog.Portal forceMount>
                        <Dialog.Overlay asChild forceMount>
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
                            />
                        </Dialog.Overlay>
                        <Dialog.Content asChild forceMount>
                            <motion.div
                                initial={{ y: "100%" }}
                                animate={{ y: 0 }}
                                exit={{ y: "100%" }}
                                transition={{ type: "spring", bounce: 0.2, duration: 0.4 }}
                                className="fixed bottom-0 left-0 right-0 z-50 mx-auto w-full max-w-md rounded-t-3xl border-t border-l border-r border-(--color-border-subtle) bg-background p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.3)] focus:outline-none pb-8"
                            >
                                <div className="mx-auto mb-6 h-1.5 w-12 rounded-full bg-(--color-border-subtle) opacity-50" />
                                <div className="mb-6 flex items-center justify-between px-2">
                                    <Dialog.Title className="text-2xl font-bold">Add Exercise</Dialog.Title>
                                    <Dialog.Close className="rounded-full p-2 transition-colors hover:bg-border-subtle/20">
                                        <X size={20} />
                                    </Dialog.Close>
                                </div>

                                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                    <input
                                        type="text"
                                        placeholder="e.g. Barbell Squat"
                                        value={exerciseName}
                                        onChange={(e) => setExerciseName(e.target.value)}
                                        className="w-full rounded-xl border border-(--color-border-subtle) bg-transparent p-4 text-lg outline-none focus:ring-2 focus:ring-foreground"
                                        autoFocus
                                    />
                                    <button
                                        type="submit"
                                        disabled={!exerciseName.trim()}
                                        className="w-full rounded-xl bg-foreground py-4 text-lg font-bold text-background disabled:opacity-50 transition-all duration-100 ease-out active:scale-[0.97]"
                                    >
                                        Add Exercise
                                    </button>
                                </form>
                            </motion.div>
                        </Dialog.Content>
                    </Dialog.Portal>
                )}
            </AnimatePresence>
        </Dialog.Root>
    );
}
