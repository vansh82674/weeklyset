"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { db } from "@/db/dexie";
import { useWorkoutStore } from "@/store/useWorkoutStore";
import { X } from "lucide-react";

export default function AddDayModal({ userId, children }: { userId: string; children: React.ReactNode }) {
    const [open, setOpen] = useState(false);
    const [dayName, setDayName] = useState("");
    const setActiveDay = useWorkoutStore((state) => state.setActiveDay);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!dayName.trim()) return;

        try {
            const newDayId = crypto.randomUUID();

            // Calculate the order so it goes at the end of the list
            const days = await db.workoutDays.where("user_id").equals(userId).toArray();
            const nextOrder = days.length > 0 ? Math.max(...days.map(d => d.order)) + 1 : 0;

            // Save locally to IndexedDB!
            await db.workoutDays.add({
                id: newDayId,
                user_id: userId,
                day_name: dayName.trim(),
                order: nextOrder,
                sync_status: 'pending_insert',
                updated_at: new Date().toISOString()
            });

            // Automatically select the new day
            setActiveDay(newDayId);
            window.dispatchEvent(new Event('trigger-sync'));
            setOpen(false);
            setDayName("");
        } catch (error) {
            console.error("Failed to add day:", error);
        }
    };

    return (
        <Dialog.Root open={open} onOpenChange={setOpen}>
            {/* We use 'asChild' so we can wrap any button we want! */}
            <Dialog.Trigger asChild>{children}</Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Overlay className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity" />
                <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-md translate-x-[-50%] translate-y-[-50%] rounded-3xl border border-[var(--color-border-subtle)] bg-background p-6 shadow-2xl focus:outline-none">
                    <div className="flex items-center justify-between mb-6">
                        <Dialog.Title className="text-2xl font-bold">Add Workout Day</Dialog.Title>
                        <Dialog.Close className="rounded-full p-2 transition-colors hover:bg-[var(--color-border-subtle)]/20">
                            <X size={20} />
                        </Dialog.Close>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <input
                            type="text"
                            placeholder="e.g. Push Day, Legs, Back & Biceps"
                            value={dayName}
                            onChange={(e) => setDayName(e.target.value)}
                            className="w-full rounded-xl border border-[var(--color-border-subtle)] bg-transparent p-4 text-lg outline-none focus:ring-2 focus:ring-foreground"
                            autoFocus
                        />
                        <button
                            type="submit"
                            disabled={!dayName.trim()}
                            className="w-full rounded-xl bg-foreground py-4 text-lg font-bold text-background disabled:opacity-50"
                        >
                            Create Day
                        </button>
                    </form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
