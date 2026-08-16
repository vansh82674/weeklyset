import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";

export default async function DashboardPage() {
    // 1. Fetch user securely on the server
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    // 2. Route guard (Middleware handles this too, but it's good double-protection)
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

                {/* Placeholder UI for Exercise Card matching our Design Doc */}
                <div className="flex flex-col rounded-2xl border border-[var(--color-border-subtle)] p-5">
                    <h2 className="mb-6 text-2xl font-bold">Barbell Bench Press</h2>

                    <div className="flex flex-col gap-5">
                        {/* Set 1 */}
                        <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-[var(--color-text-secondary)]">1</span>
                            <div className="flex gap-3">
                                <div className="flex h-14 w-24 items-center justify-center rounded-xl bg-[var(--color-border-subtle)]/20 text-lg font-mono text-[var(--color-text-secondary)]">
                                    -- kg
                                </div>
                                <div className="flex h-14 w-24 items-center justify-center rounded-xl bg-[var(--color-border-subtle)]/20 text-lg font-mono text-[var(--color-text-secondary)]">
                                    -- reps
                                </div>
                            </div>
                        </div>

                        {/* Set 2 */}
                        <div className="flex items-center justify-between">
                            <span className="text-lg font-bold text-[var(--color-text-secondary)]">2</span>
                            <div className="flex gap-3">
                                <div className="flex h-14 w-24 items-center justify-center rounded-xl bg-[var(--color-border-subtle)]/20 text-lg font-mono text-[var(--color-text-secondary)]">
                                    -- kg
                                </div>
                                <div className="flex h-14 w-24 items-center justify-center rounded-xl bg-[var(--color-border-subtle)]/20 text-lg font-mono text-[var(--color-text-secondary)]">
                                    -- reps
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>

            {/* Bottom Floating Action Button (FAB) */}
            <div className="fixed bottom-6 left-0 right-0 flex justify-center px-6">
                <button className="w-full max-w-sm rounded-2xl bg-foreground py-4 text-lg font-bold text-background shadow-lg transition-transform active:scale-95">
                    Complete Workout
                </button>
            </div>
        </div>
    );
}
