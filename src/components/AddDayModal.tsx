"use client";
import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { db } from "@/db/dexie";
import { useWorkoutStore } from "@/store/useWorkoutStore";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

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
            
            // Check for case-insensitive duplicate
            const duplicate = days.find((d: any) => d.day_name.trim().toLowerCase() === dayName.trim().toLowerCase());
            if (duplicate) {
                toast.error("A day with this name already exists!");
                return;
            }

            const nextOrder = days.length > 0 ? Math.max(...days.map((d: any) => d.order)) + 1 : 0;

            // Save locally to IndexedDB!
            await db.workoutDays.add({
                id: newDayId,
                user_id: userId,
                day_name: dayName.trim(),
                order: nextOrder,
                last_completed_at: null,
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
                                <div className="flex justify-between items-center mb-6 px-2">
                                    <h2 className="text-2xl font-bold">Add Workout Day</h2>
                                    <button onClick={() => setOpen(false)} className="p-2 rounded-full hover:bg-border-subtle/20 transition-colors">
                                        <X size={20} />
                                    </button>
                                </div>

                                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                                    <input
                                        type="text"
                                        placeholder="e.g. Push Day, Legs, Back & Biceps"
                                        value={dayName}
                                        onChange={(e) => setDayName(e.target.value)}
                                        className="w-full rounded-xl border border-(--color-border-subtle) bg-transparent p-4 text-lg outline-none focus:ring-2 focus:ring-foreground"
                                        autoFocus
                                    />
                                    <button
                                        type="submit"
                                        disabled={!dayName.trim()}
                                        className="w-full rounded-xl bg-foreground py-4 text-lg font-bold text-background disabled:opacity-50 transition-all duration-100 ease-out active:scale-[0.97]"
                                    >
                                        Create Day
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
