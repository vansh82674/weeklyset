import Dexie, { type EntityTable } from 'dexie';

export interface LocalWorkoutDay {
    id: string;
    user_id: string;
    day_name: string;
    order: number;
    last_completed_at: string | null; // Tracks when this day was last completed for 7-day reset
    sync_status: 'synced' | 'pending_insert' | 'pending_update' | 'pending_delete';
    updated_at: string;
}

export interface LocalDeletedItem {
    id: string;
    type: 'day' | 'exercise' | 'log';
}

export interface LocalExercise {
    id: string;
    day_id: string;
    exercise_name: string;
    is_warmup_enabled: boolean;
    order: number;
    sync_status: 'synced' | 'pending_insert' | 'pending_update' | 'pending_delete';
    updated_at: string;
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
    updated_at: string;
}

const db = new Dexie('WeeklySetLocalDB') as Dexie & {
    workoutDays: EntityTable<LocalWorkoutDay, 'id'>;
    exercises: EntityTable<LocalExercise, 'id'>;
    setLogs: EntityTable<LocalSetLog, 'id'>;
    deletedItems: EntityTable<LocalDeletedItem, 'id'>;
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

// Version 3 (Adding updated_at for conflict resolution)
db.version(3).stores({
    workoutDays: 'id, user_id, order, sync_status',
    exercises: 'id, day_id, order, sync_status',
    setLogs: 'id, exercise_id, sync_status'
}).upgrade(tx => {
    const now = new Date().toISOString();
    return tx.table('workoutDays').toCollection().modify({ updated_at: now })
        .then(() => tx.table('exercises').toCollection().modify({ updated_at: now }))
        .then(() => tx.table('setLogs').toCollection().modify({ updated_at: now }));
});

// Version 4 (Adding last_completed_at for 7-day reset)
db.version(4).stores({
    workoutDays: 'id, user_id, order, sync_status, last_completed_at',
    exercises: 'id, day_id, order, sync_status',
    setLogs: 'id, exercise_id, sync_status'
}).upgrade(tx => {
    return tx.table('workoutDays').toCollection().modify({ last_completed_at: null });
});

// Version 5 (Tracking deletions)
db.version(5).stores({
    deletedItems: 'id, type'
});

export { db };
