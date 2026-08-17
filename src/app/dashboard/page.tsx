import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import ExerciseCard from "@/components/ExerciseCard";
import CompleteWorkoutButton from "@/components/CompleteWorkoutButton";


export default async function DashboardPage() {
    // 1. Fetch user securely on the server
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // 2. Route guard 
    if (!user) {
        redirect("/login");
    }

    // 3. Inline Server Action for logging out
    const signOut = async () => {
        "use server";
        const supabaseServer = await createClient();
        await supabaseServer.auth.signOut();
        redirect("/login");
    };

    return (
        <div className="flex min-h-screen flex-col pb-24">
            {/* Sticky Top Navigation */}
            <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--color-border-subtle)] bg-background/80 px-6 py-4 backdrop-blur-md">
                <h1 className="text-2xl font-bold tracking-tight">Today's Split</h1>
                <form action={signOut}>
                    <button type="submit" className="flex items-center text-[var(--color-text-secondary)] transition-colors hover:text-foreground">
                        <LogOut size={24} />
                    </button>
                </form>
            </header>

            {/* Main Content Area */}
            <main className="flex flex-col gap-6 p-6">
                <p className="text-sm text-[var(--color-text-secondary)]">
                    Logged in as: {user.email}
                </p>

                {/* Using our shiny new interactive components! */}
                <ExerciseCard exerciseId="ex_1" exerciseName="Barbell Bench Press" />
                <ExerciseCard exerciseId="ex_2" exerciseName="Incline Dumbbell Press" />
            </main>

            {/* Bottom Floating Action Button (FAB) */}
            <div className="fixed bottom-6 left-0 right-0 flex justify-center px-6">
                <CompleteWorkoutButton />
            </div>
        </div>
    );
}
