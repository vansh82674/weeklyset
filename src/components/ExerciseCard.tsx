"use client";
import SetRow from "./SetRow";
import { db } from "@/db/dexie";
import { Trash2 } from "lucide-react";
import { motion } from "framer-motion";

interface ExerciseCardProps {
    exerciseId: string;
    exerciseName: string;
}

export default function ExerciseCard({ exerciseId, exerciseName }: ExerciseCardProps) {
    const sets = [0, 1];

    const handleDelete = async () => {
        if (confirm(`Are you sure you want to delete "${exerciseName}"?`)) {
            await db.exercises.delete(exerciseId);
        }
    };

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
            className="flex flex-col rounded-2xl border border-[var(--color-border-subtle)] bg-background p-5 shadow-sm"
        >
            <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold">{exerciseName}</h2>
                <button
                    onClick={handleDelete}
                    className="rounded-full p-2 text-[var(--color-text-secondary)] transition-colors hover:bg-red-500/10 hover:text-red-500"
                >
                    <Trash2 size={20} />
                </button>
            </div>
            <div className="flex flex-col gap-3">
                {sets.map((setIndex) => (
                    <SetRow key={setIndex} exerciseId={exerciseId} setIndex={setIndex} />
                ))}
            </div>
        </motion.div>
    );
}
