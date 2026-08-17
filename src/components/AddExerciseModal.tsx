"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { db } from "@/db/dexie";
import { X } from "lucide-react";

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
                <button className="flex w-full items-center justify-center rounded-2xl border-2 border-dashed border-[var(--color-border-subtle)] py-6 text-lg font-bold text-[var(--color-text-secondary)] transition-colors hover:border-foreground hover:text-foreground">
                    + Add Exercise
                </button>
            </Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity" />
                <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] rounded-3xl border border-[var(--color-border-subtle)] bg-background p-6 shadow-2xl focus:outline-none">
                    <div className="flex items-center justify-between mb-6">
                        <Dialog.Title className="text-2xl font-bold">Add Exercise</Dialog.Title>
                        <Dialog.Close className="rounded-full p-2 transition-colors hover:bg-[var(--color-border-subtle)]/20">
                            <X size={20} />
                        </Dialog.Close>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <input
                            type="text"
                            placeholder="e.g. Barbell Squat"
                            value={exerciseName}
                            onChange={(e) => setExerciseName(e.target.value)}
                            className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-transparent p-4 text-lg outline-none focus:ring-2 focus:ring-foreground"
                            autoFocus
                        />
                        <button
                            type="submit"
                            disabled={!exerciseName.trim()}
                            className="w-full rounded-xl bg-foreground py-4 text-lg font-bold text-background disabled:opacity-50"
                        >
                            Add Exercise
                        </button>
                    </form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
