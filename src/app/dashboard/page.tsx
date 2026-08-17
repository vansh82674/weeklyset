import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import DashboardClient from "./DashboardClient";

export default async function DashboardPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    return (
        <div className="flex min-h-screen flex-col pb-24 pt-2">
            <h1 className="text-3xl font-bold tracking-tight px-6 mb-2">Today's Split</h1>
            {/* We pass the secure user ID down to the Client Component */}
            <DashboardClient userId={user.id} />
        </div>
    );
}
