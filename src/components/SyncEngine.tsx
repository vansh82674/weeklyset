"use client";
import { useEffect, useState, useCallback } from "react";
import { db } from "@/db/dexie";
import { syncWithCloud } from "@/actions/sync";
import { hydrateFromCloud } from "@/actions/hydrate";
import { Cloud, CloudOff, RefreshCw } from "lucide-react";
import { usePathname } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import { useWorkoutStore } from "@/store/useWorkoutStore";

export default function SyncEngine() {
    const [isOnline, setIsOnline] = useState(true);
    const [isSyncing, setIsSyncing] = useState(false);
    
    const isHydrating = useWorkoutStore((state) => state.isHydrating);
    const setIsHydrating = useWorkoutStore((state) => state.setIsHydrating);
    
    const pathname = usePathname();
    const supabase = createClient();

    const runSync = useCallback(async () => {
        if (!navigator.onLine || isSyncing) return;

        setIsSyncing(true);
        try {
            // SELF-HEALING: Fix any corrupt data from before the Zod fix where empty strings were saved instead of nulls
            // Before sending, ensure numbers are sent as numbers (Dexie might store empty string from inputs as string sometimes)
            const logsToFix = await db.setLogs.where('sync_status').anyOf('pending_insert', 'pending_update').toArray();
            logsToFix.forEach((log: any) => {
                log.reps = (log.reps as any) === "" || log.reps === null ? null : Number(log.reps);
                log.weight = (log.weight as any) === "" || log.weight === null ? null : Number(log.weight);
            });

            // OPTIMIZATION: Only grab things that are pending_insert, pending_update or pending deletions!
            const pendingDays = await db.workoutDays.where('sync_status').anyOf('pending_insert', 'pending_update').toArray();
            const pendingExercises = await db.exercises.where('sync_status').anyOf('pending_insert', 'pending_update').toArray();
            const pendingLogs = await db.setLogs.where('sync_status').anyOf('pending_insert', 'pending_update').toArray();
            const pendingDeletes = await db.deletedItems.toArray();

            if (pendingDays.length === 0 && pendingExercises.length === 0 && pendingLogs.length === 0 && pendingDeletes.length === 0) {
                setIsSyncing(false);
                return; // Nothing to sync! No DB writes wasted!
            }

            console.log("Starting optimized background sync...");

            const result = await syncWithCloud({
                workoutDays: pendingDays,
                exercises: pendingExercises,
                setLogs: pendingLogs,
                deletedItems: pendingDeletes
            });

            if (result.success) {
                console.log("Sync Successful!");
                // Mark ALL synced items so they aren't pushed again
                const syncedDayIds = pendingDays.map((d: any) => d.id);
                const syncedExIds = pendingExercises.map((e: any) => e.id);
                const syncedLogIds = pendingLogs.map((l: any) => l.id);
                const syncedDeleteIds = pendingDeletes.map((d: any) => d.id);

                if (syncedDayIds.length > 0) await db.workoutDays.where('id').anyOf(syncedDayIds).modify({ sync_status: 'synced' });
                if (syncedExIds.length > 0) await db.exercises.where('id').anyOf(syncedExIds).modify({ sync_status: 'synced' });
                if (syncedLogIds.length > 0) await db.setLogs.where('id').anyOf(syncedLogIds).modify({ sync_status: 'synced' });
                if (syncedDeleteIds.length > 0) await db.deletedItems.where('id').anyOf(syncedDeleteIds).delete();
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
        window.addEventListener('trigger-sync', runSync);

        const initHydrationAndSync = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                setIsHydrating(false);
                return;
            }

            const hydratedFlag = localStorage.getItem(`hydrated_${user.id}`);
            if (!hydratedFlag && navigator.onLine) {
                console.log("Hydrating local database from cloud...");
                const res = await hydrateFromCloud();
                if (res.success && res.data) {
                    await db.transaction('rw', db.workoutDays, db.exercises, db.setLogs, async () => {
                        if (res.data.workoutDays.length > 0) {
                            await db.workoutDays.bulkPut(res.data.workoutDays.map((d: any) => ({ ...d, user_id: d.userId, day_name: d.dayName, last_completed_at: d.lastCompletedAt ? new Date(d.lastCompletedAt).toISOString() : null, sync_status: 'synced', updated_at: new Date(d.updatedAt).toISOString() })));
                        }
                        if (res.data.exercises.length > 0) {
                            await db.exercises.bulkPut(res.data.exercises.map((e: any) => ({ ...e, day_id: e.dayId, exercise_name: e.exerciseName, is_warmup_enabled: e.isWarmupEnabled, sync_status: 'synced', updated_at: new Date(e.updatedAt).toISOString() })));
                        }
                        if (res.data.setLogs.length > 0) {
                            await db.setLogs.bulkPut(res.data.setLogs.map((l: any) => ({ ...l, exercise_id: l.exerciseId, set_number: l.setNumber, completed_at: l.completedAt, sync_status: 'synced', updated_at: new Date(l.updatedAt).toISOString() })));
                        }
                    });
                }
                localStorage.setItem(`hydrated_${user.id}`, 'true');
            }
            setIsHydrating(false);
            runSync();
        };

        initHydrationAndSync();

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('trigger-sync', runSync);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (isHydrating && pathname !== '/login' && pathname !== '/') {
        return (
            <div className={`fixed bottom-[calc(9rem+env(safe-area-inset-bottom))] left-6 z-50 flex h-10 w-10 items-center justify-center rounded-full glass-panel shadow-lg border border-white/10 ${pathname === '/' || pathname === '/login' ? 'hidden' : ''}`} title="Hydrating offline data...">
                <RefreshCw className="animate-spin text-purple-500" size={18} />
            </div>
        );
    }

    return (
        <div className={`fixed bottom-[calc(9rem+env(safe-area-inset-bottom))] left-6 z-50 flex h-10 w-10 items-center justify-center rounded-full glass-panel shadow-lg border border-white/10 ${pathname === '/' || pathname === '/login' ? 'hidden' : ''}`}>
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
