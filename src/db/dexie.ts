import Dexie, { type EntityTable } from 'dexie';

// Define the shape of our local tables
// Notice we use the exact same types we used in Drizzle!
export interface LocalWorkoutDay {
    id: string;
    user_id: string;
    day_name: string;
    order: number;
}

export interface LocalExercise {
    id: string;
    day_id: string;
    exercise_name: string;
    is_warmup_enabled: boolean;
    order: number;
}

export interface LocalSetLog {
    id: string;
    exercise_id: string;
    set_number: number;
    weight: number | null;
    reps: number | null;
    unit: string;
    completed_at: string;
    // We track sync status locally so we know what needs to be pushed to Supabase when the internet returns!
    sync_status: 'synced' | 'pending_insert' | 'pending_update' | 'pending_delete';
}

// Initialize the Dexie Database
const db = new Dexie('WeeklySetLocalDB') as Dexie & {
    workoutDays: EntityTable<LocalWorkoutDay, 'id'>;
    exercises: EntityTable<LocalExercise, 'id'>;
    setLogs: EntityTable<LocalSetLog, 'id'>;
};

// Define the Schema (only index the fields we plan to search or filter by)
db.version(1).stores({
    workoutDays: 'id, user_id, order',
    exercises: 'id, day_id, order',
    setLogs: 'id, exercise_id, sync_status'
});

export { db };
