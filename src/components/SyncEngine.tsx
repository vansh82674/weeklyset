"use client";
import { useEffect, useState, useCallback } from "react";
import { db } from "@/db/dexie";
import { syncWithCloud } from "@/actions/sync";
import { Cloud, CloudOff, RefreshCw } from "lucide-react";

export default function SyncEngine() {
    const [isOnline, setIsOnline] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);

    const runSync = useCallback(async () => {
        if (!navigator.onLine || isSyncing) return;

        setIsSyncing(true);
        try {
            // OPTIMIZATION: Only grab things that are pending_insert!
            const pendingDays = await db.workoutDays.where('sync_status').equals('pending_insert').toArray();
            const pendingExercises = await db.exercises.where('sync_status').equals('pending_insert').toArray();
            const pendingLogs = await db.setLogs.where('sync_status').equals('pending_insert').toArray();

            if (pendingDays.length === 0 && pendingExercises.length === 0 && pendingLogs.length === 0) {
                setIsSyncing(false);
                return; // Nothing to sync! No DB writes wasted!
            }

            console.log("Starting optimized background sync...");

            const result = await syncWithCloud({
                workoutDays: pendingDays,
                exercises: pendingExercises,
                setLogs: pendingLogs
            });

            if (result.success) {
                console.log("Sync Successful!");
                // Mark ALL synced items so they aren't pushed again
                const syncedDayIds = pendingDays.map(d => d.id);
                const syncedExIds = pendingExercises.map(e => e.id);
                const syncedLogIds = pendingLogs.map(l => l.id);

                if (syncedDayIds.length > 0) await db.workoutDays.where('id').anyOf(syncedDayIds).modify({ sync_status: 'synced' });
                if (syncedExIds.length > 0) await db.exercises.where('id').anyOf(syncedExIds).modify({ sync_status: 'synced' });
                if (syncedLogIds.length > 0) await db.setLogs.where('id').anyOf(syncedLogIds).modify({ sync_status: 'synced' });
            }
        } catch (error) {
            console.error("Sync Error:", error);
        } finally {
            setIsSyncing(false);
        }
    }, [isSyncing]);

    useEffect(() => {
        setIsOnline(navigator.onLine);

        const handleOnline = () => {
            setIsOnline(true);
            runSync();
        };
        const handleOffline = () => setIsOnline(false);

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        const purgeAndReset = async () => {
            // BUG FIX: Delete corrupt hardcoded data from Phase 4
            await db.setLogs.where('exercise_id').equals('ex_1').delete();
            await db.setLogs.where('exercise_id').equals('ex_2').delete();

            // 7-Day Reset
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

            const oldLogs = await db.setLogs
                .filter(log => new Date(log.completed_at) < sevenDaysAgo)
                .toArray();

            if (oldLogs.length > 0) {
                const oldLogIds = oldLogs.map(log => log.id);
                await db.setLogs.bulkDelete(oldLogIds);
            }
        };

        purgeAndReset().then(() => runSync());

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, [runSync]);

    return (
        <div className="fixed bottom-6 left-6 z-50 flex h-10 w-10 items-center justify-center rounded-full bg-background shadow-lg border border-[var(--color-border-subtle)]">
            {isSyncing ? (
                <RefreshCw size={18} className="animate-spin text-blue-500" />
            ) : isOnline ? (
                <Cloud size={18} className="text-green-500" />
            ) : (
                <CloudOff size={18} className="text-red-500" />
            )}
        </div>
    );
}
