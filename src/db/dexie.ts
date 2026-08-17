import Dexie, { type EntityTable } from 'dexie';

export interface LocalWorkoutDay {
    id: string;
    user_id: string;
    day_name: string;
    order: number;
    sync_status: 'synced' | 'pending_insert' | 'pending_update' | 'pending_delete';
}

export interface LocalExercise {
    id: string;
    day_id: string;
    exercise_name: string;
    is_warmup_enabled: boolean;
    order: number;
    sync_status: 'synced' | 'pending_insert' | 'pending_update' | 'pending_delete';
}

export interface LocalSetLog {
    id: string;
    exercise_id: string;
    set_number: number;
    weight: number | null;
    reps: number | null;
    unit: string;
    completed_at: string;
    sync_status: 'synced' | 'pending_insert' | 'pending_update' | 'pending_delete';
}

const db = new Dexie('WeeklySetLocalDB') as Dexie & {
    workoutDays: EntityTable<LocalWorkoutDay, 'id'>;
    exercises: EntityTable<LocalExercise, 'id'>;
    setLogs: EntityTable<LocalSetLog, 'id'>;
};

// Version 1 (Original)
db.version(1).stores({
    workoutDays: 'id, user_id, order',
    exercises: 'id, day_id, order',
    setLogs: 'id, exercise_id, sync_status'
});

// Version 2 (Adding sync_status to everything!)
db.version(2).stores({
    workoutDays: 'id, user_id, order, sync_status',
    exercises: 'id, day_id, order, sync_status',
    setLogs: 'id, exercise_id, sync_status'
}).upgrade(tx => {
    // Run this migration once to ensure all old data is queued for sync
    return tx.table('workoutDays').toCollection().modify({ sync_status: 'pending_insert' })
        .then(() => tx.table('exercises').toCollection().modify({ sync_status: 'pending_insert' }));
});

export { db };
