"use client";
import { useEffect, useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/db/dexie";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

export default function HistoryClient() {
    const [selectedDay, setSelectedDay] = useState<string>("All");

    // We fetch everything from Dexie
    const logs = useLiveQuery(async () => {
        const allLogs = await db.setLogs.toArray();
        return allLogs.sort((a, b) => new Date(b.completed_at).getTime() - new Date(a.completed_at).getTime());
    });
    const exercises = useLiveQuery(() => db.exercises.toArray());
    const days = useLiveQuery(() => db.workoutDays.orderBy('order').toArray());

    if (!logs || !exercises || !days) return <div className="text-center text-zinc-500 mt-10">Loading history...</div>;

    // Build a map for quick lookups
    const exMap = new Map(exercises.map(e => [e.id, e]));
    const dayMap = new Map(days.map(d => [d.id, d]));

    // Filter logs if a specific day is selected
    const filteredLogs = logs.filter(log => {
        if (selectedDay === "All") return true;
        const ex = exMap.get(log.exercise_id);
        if (!ex) return false;
        const day = dayMap.get(ex.day_id);
        if (!day) return false;
        return day.day_name === selectedDay;
    });

    // Group logs by Date (e.g. "Aug 15, 2026")
    const groupedLogs = filteredLogs.reduce((acc, log) => {
        const dateStr = format(new Date(log.completed_at), 'MMM d, yyyy');
        if (!acc[dateStr]) acc[dateStr] = [];
        acc[dateStr].push(log);
        return acc;
    }, {} as Record<string, typeof logs>);

    return (
        <div className="flex flex-col space-y-6">
            {/* Filter Dropdown */}
            <div className="flex justify-center mb-2">
                <select 
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                    className="glass-panel text-sm text-(--color-foreground) px-4 py-2 rounded-full outline-none focus:ring-2 focus:ring-foreground/20 appearance-none text-center cursor-pointer"
                >
                    <option value="All" className="bg-(--color-background) text-(--color-foreground)">All Workouts</option>
                    {days.map(d => (
                        <option key={d.id} value={d.day_name} className="bg-(--color-background) text-(--color-foreground)">
                            {d.day_name}
                        </option>
                    ))}
                </select>
            </div>

            {/* List */}
            <div className="space-y-8">
                <AnimatePresence mode="popLayout">
                    {Object.entries(groupedLogs).map(([dateStr, dayLogs]) => (
                        <motion.div 
                            key={dateStr}
                            layout
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                            className="space-y-3"
                        >
                            <h3 className="text-zinc-400 text-sm font-semibold sticky top-0 bg-background/80 backdrop-blur py-1 z-10 px-2">{dateStr}</h3>
                            <div className="glass-panel rounded-2xl p-1 overflow-hidden divide-y divide-border-subtle/30">
                                {dayLogs.map((log) => {
                                    const ex = exMap.get(log.exercise_id);
                                    const exName = ex ? ex.exercise_name : "Unknown Exercise";
                                    const timeStr = format(new Date(log.completed_at), 'h:mm a');
                                    return (
                                        <div key={log.id} className="flex justify-between items-center p-3 px-4">
                                            <div className="flex flex-col">
                                                <span className="text-(--color-foreground) text-sm font-medium">{exName}</span>
                                                <span className="text-(--color-text-secondary) text-xs text-left">Set {log.set_number} • {timeStr}</span>
                                            </div>
                                            <div className="text-(--color-foreground) font-bold text-sm bg-foreground/10 px-3 py-1 rounded-lg">
                                                {log.weight}{log.unit} × {log.reps}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
                
                {Object.keys(groupedLogs).length === 0 && (
                    <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="text-center text-zinc-500 py-10 glass-panel rounded-2xl"
                    >
                        No logs found for this selection.
                    </motion.div>
                )}
            </div>
        </div>
    );
}
