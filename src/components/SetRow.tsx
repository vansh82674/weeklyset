"use client";
import { useWorkoutStore } from "@/store/useWorkoutStore";

interface SetRowProps {
    exerciseId: string;
    setIndex: number;
}

export default function SetRow({ exerciseId, setIndex }: SetRowProps) {
    // Connect to our global Zustand state
    const updateSet = useWorkoutStore((state) => state.updateSet);
    const activeSets = useWorkoutStore((state) => state.activeSets);

    // Get current values from state, default to empty if nothing typed yet
    const currentSet = activeSets[exerciseId]?.[setIndex] || { weight: '', reps: '' };

    return (
        <div className="flex items-center justify-between py-2">
            <span className="text-lg font-bold text-[var(--color-text-secondary)]">
                {setIndex + 1}
            </span>
            <div className="flex gap-3">
                <input
                    type="number"
                    placeholder="kg"
                    value={currentSet.weight || ''}
                    onChange={(e) => updateSet(exerciseId, setIndex, Number(e.target.value) || null, currentSet.reps as number | null)}
                    className="flex h-14 w-24 items-center justify-center rounded-xl bg-[var(--color-border-subtle)]/20 text-center text-lg font-mono text-foreground outline-none transition-all focus:ring-2 focus:ring-foreground"
                />
                <input
                    type="number"
                    placeholder="reps"
                    value={currentSet.reps || ''}
                    onChange={(e) => updateSet(exerciseId, setIndex, currentSet.weight as number | null, Number(e.target.value) || null)}
                    className="flex h-14 w-24 items-center justify-center rounded-xl bg-[var(--color-border-subtle)]/20 text-center text-lg font-mono text-foreground outline-none transition-all focus:ring-2 focus:ring-foreground"
                />
            </div>
        </div>
    );
}
