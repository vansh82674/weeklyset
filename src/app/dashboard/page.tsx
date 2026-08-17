import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const signOut = async () => {
        "use server";
        const supabaseServer = await createClient();
        await supabaseServer.auth.signOut();
        redirect("/login");
    };

    return (
        <div className="flex min-h-screen flex-col pb-24">
            {/* Sticky Header stays Server-Side for fast initial load */}
            <header className="sticky top-0 z-10 flex items-center justify-between border-b border-[var(--color-border-subtle)] bg-background/80 px-6 py-4 backdrop-blur-md">
                <h1 className="text-2xl font-bold tracking-tight">Today's Split</h1>
                <form action={signOut}>
                    <button type="submit" className="flex items-center text-[var(--color-text-secondary)] transition-colors hover:text-foreground">
                        <LogOut size={24} />
                    </button>
                </form>
            </header>

            {/* We pass the secure user ID down to the Client Component */}
            <DashboardClient userId={user.id} />
        </div>
    );
}
