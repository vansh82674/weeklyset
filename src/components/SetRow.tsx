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
                    min="0"
                    inputMode="decimal"
                    placeholder="kg"
                    value={currentSet.weight || ''}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val.includes('-')) return;
                        updateSet(exerciseId, setIndex, val === '' ? null : Math.max(0, Number(val)), currentSet.reps as number | null);
                    }}
                    className="flex h-14 w-24 items-center justify-center rounded-xl bg-white/10 text-center text-lg font-mono text-foreground outline-none transition-all focus:ring-2 focus:ring-foreground"
                />
                <input
                    type="number"
                    min="0"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder="reps"
                    value={currentSet.reps || ''}
                    onChange={(e) => {
                        const val = e.target.value;
                        if (val.includes('-')) return;
                        updateSet(exerciseId, setIndex, currentSet.weight as number | null, val === '' ? null : Math.max(0, Number(val)));
                    }}
                    className="flex h-14 w-24 items-center justify-center rounded-xl bg-white/10 text-center text-lg font-mono text-foreground outline-none transition-all focus:ring-2 focus:ring-foreground"
                />
            </div>
        </div>
    );
}
