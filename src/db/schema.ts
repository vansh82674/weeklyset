import { pgTable, uuid, text, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";

// 1. USERS TABLE
// We link this to the Supabase Auth system. The 'id' here will match the Supabase Auth UUID.
export const users = pgTable("users", {
    id: uuid("id").primaryKey().notNull(), // Matches Supabase auth.users ID
    name: text("name"),
    email: text("email").notNull(),
    preferredUnit: text("preferred_unit").default("kg").notNull(), // kg or lbs
    createdAt: timestamp("created_at").defaultNow().notNull(),
});

// 2. WORKOUT DAYS (e.g., "Push", "Pull", "Legs")
// A user can have multiple workout days (1-to-Many relationship)
export const workoutDays = pgTable("workout_days", {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: 'cascade' }).notNull(),
    dayName: text("day_name").notNull(), // e.g., "Leg Day"
    order: integer("order").notNull(), // To sort days (1 for Monday, 2 for Tuesday, etc.)
    lastCompletedAt: timestamp("last_completed_at"), // Tracks when this day was last completed for 7-day reset
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 3. EXERCISES (e.g., "Barbell Bench Press")
// A workout day has multiple exercises.
export const exercises = pgTable("exercises", {
    id: uuid("id").primaryKey().defaultRandom(),
    dayId: uuid("day_id").references(() => workoutDays.id, { onDelete: 'cascade' }).notNull(),
    exerciseName: text("exercise_name").notNull(),
    isWarmupEnabled: boolean("is_warmup_enabled").default(false).notNull(),
    order: integer("order").notNull(), // To sort exercises within the day
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// 4. SET LOGS
// This tracks the actual weights and reps lifted.
// Notice we use completedAt. This is crucial for our "7-Day Reset" feature!
export const setLogs = pgTable("set_logs", {
    id: uuid("id").primaryKey().defaultRandom(),
    exerciseId: uuid("exercise_id").references(() => exercises.id, { onDelete: 'cascade' }).notNull(),
    setNumber: integer("set_number").notNull(), // Usually 1 or 2
    weight: real("weight"),
    reps: integer("reps"),
    unit: text("unit").default("kg"),
    completedAt: timestamp("completed_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
