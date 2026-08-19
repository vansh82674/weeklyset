import { create } from 'zustand';

// Define the shape of our global state
interface WorkoutState {
    activeDayId: string | null;
    setActiveDay: (dayId: string) => void;

    isHydrating: boolean;
    setIsHydrating: (val: boolean) => void;

    // A temporary array to hold set data before we write it to Dexie
    activeSets: Record<string, { weight: number | null; reps: number | null }[]>;

    // Function to update a specific set for a specific exercise
    updateSet: (exerciseId: string, setIndex: number, weight: number | null, reps: number | null) => void;

    // Function to remove a set
    removeSet: (exerciseId: string, setIndex: number) => void;

    // Clear the active sets (e.g. when finishing a workout)
    clearActiveWorkout: () => void;
}

// Create the actual Zustand store
export const useWorkoutStore = create<WorkoutState>((set) => ({
    activeDayId: null,
    setActiveDay: (dayId) => set({ activeDayId: dayId }),

    isHydrating: true,
    setIsHydrating: (val) => set({ isHydrating: val }),

    activeSets: {},

    updateSet: (exerciseId, setIndex, weight, reps) =>
        set((state) => {
            // Get the existing sets for this exercise, or default to an empty array
            const exerciseSets = state.activeSets[exerciseId] || [];

            // Clone the array so we don't mutate state directly (React rule!)
            const newSets = [...exerciseSets];

            // Update the specific set index
            newSets[setIndex] = { weight, reps };

            return {
                activeSets: {
                    ...state.activeSets,
                    [exerciseId]: newSets
                }
            };
        }),

    removeSet: (exerciseId, setIndex) =>
        set((state) => {
            const exerciseSets = state.activeSets[exerciseId] || [];
            const newSets = [...exerciseSets];
            newSets.splice(setIndex, 1);
            
            return {
                activeSets: {
                    ...state.activeSets,
                    [exerciseId]: newSets
                }
            };
        }),

    clearActiveWorkout: () => set({ activeSets: {} })
}));
