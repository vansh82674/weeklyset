"use client";
import SetRow from "./SetRow";
import { db } from "@/db/dexie";
import { Trash2, Plus, Minus, GripVertical } from "lucide-react";
import { motion, AnimatePresence, Reorder, useDragControls } from "framer-motion";
import toast from "react-hot-toast";
import { useState } from "react";
import { useWorkoutStore } from "@/store/useWorkoutStore";

interface ExerciseCardProps {
    exercise: { id: string; exercise_name: string; [key: string]: any };
}

export default function ExerciseCard({ exercise }: ExerciseCardProps) {
    const { id: exerciseId, exercise_name: exerciseName } = exercise;
    const [numSets, setNumSets] = useState(2);
    const removeSetFromStore = useWorkoutStore((state) => state.removeSet);
    const controls = useDragControls();

    const handleDelete = () => {
        toast((t) => (
            <div className="flex flex-col gap-3 min-w-50">
                <span className="font-bold text-white text-base">Delete {exerciseName}?</span>
                <div className="flex justify-end gap-2 mt-1">
                    <button onClick={() => toast.dismiss(t.id)} className="px-4 py-2 rounded-lg bg-border-subtle/50 hover:bg-(--color-border-subtle) text-sm transition-colors">Cancel</button>
                    <button onClick={async () => { 
                        toast.dismiss(t.id); 
                        
                        const logIds = await db.setLogs.where("exercise_id").equals(exerciseId).primaryKeys();
                        const deletedRecords: { id: string, type: 'log' | 'exercise' | 'day' }[] = [
                            ...logIds.map((id: string) => ({ id, type: 'log' as const })),
                            { id: exerciseId, type: 'exercise' as const }
                        ];
                        await db.deletedItems.bulkAdd(deletedRecords);

                        await db.setLogs.where("exercise_id").equals(exerciseId).delete();
                        await db.exercises.delete(exerciseId); 
                        window.dispatchEvent(new Event('trigger-sync'));
                        toast.success("Exercise deleted."); 
                    }} className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500 hover:text-white text-sm font-bold transition-colors">Delete</button>
                </div>
            </div>
        ), { duration: Infinity, id: 'delete-ex' });
    };

    return (
        <Reorder.Item 
            value={exercise} 
            dragListener={false} 
            dragControls={controls}
            className="mb-4"
        >
            <motion.div
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                className="glass-panel rounded-2xl p-4"
            >
                <div className="mb-6 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div 
                            className="touch-none cursor-grab text-(--color-text-secondary) hover:text-foreground transition-colors p-1 -ml-2"
                            onPointerDown={(e) => controls.start(e)}
                        >
                            <GripVertical size={24} />
                        </div>
                        <h2 className="text-2xl font-bold">{exerciseName}</h2>
                    </div>
                    <button
                    onClick={handleDelete}
                    className="rounded-full p-2 text-(--color-text-secondary) transition-colors hover:bg-red-500/10 hover:text-red-500"
                >
                    <Trash2 size={20} />
                </button>
            </div>
            <div className="flex flex-col gap-3">
                <AnimatePresence>
                    {Array.from({ length: numSets }).map((_, setIndex) => (
                        <SetRow key={setIndex} exerciseId={exerciseId} setIndex={setIndex} />
                    ))}
                </AnimatePresence>
                
                <div className="mt-2 flex gap-2">
                    <button
                        onClick={() => setNumSets(n => n + 1)}
                        className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-white/10 py-2 text-sm font-bold text-foreground transition-colors hover:bg-white/20"
                    >
                        <Plus size={16} /> Add Set
                    </button>
                    {numSets > 1 && (
                        <button
                            onClick={() => {
                                const newCount = numSets - 1;
                                setNumSets(newCount);
                                removeSetFromStore(exerciseId, newCount);
                            }}
                            className="flex items-center justify-center rounded-xl bg-red-500/10 px-4 text-sm font-bold text-red-500 transition-colors hover:bg-red-500/20"
                        >
                            <Minus size={16} />
                        </button>
                    )}
                </div>
            </div>
            </motion.div>
        </Reorder.Item>
    );
}
