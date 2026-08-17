"use client";
import SetRow from "./SetRow";

interface ExerciseCardProps {
    exerciseId: string;
    exerciseName: string;
}

export default function ExerciseCard({ exerciseId, exerciseName }: ExerciseCardProps) {
    // Hardcoding 2 sets per exercise as per our core design specs
    const sets = [0, 1];

    return (
        <div className="flex flex-col rounded-2xl border border-[var(--color-border-subtle)] p-5">
            <h2 className="mb-6 text-2xl font-bold">{exerciseName}</h2>
            <div className="flex flex-col gap-3">
                {sets.map((setIndex) => (
                    <SetRow key={setIndex} exerciseId={exerciseId} setIndex={setIndex} />
                ))}
            </div>
        </div>
    );
}
