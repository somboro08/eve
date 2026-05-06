import { auth } from "@/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();

  if (!session) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col items-center p-24">
      <h1 className="text-4xl font-bold">Dashboard</h1>
      <p className="mt-4">Welcome, {session.user?.name || "User"}!</p>
      <p className="text-gray-500">{session.user?.email}</p>

      <div className="mt-8">
        <Link href="/events/new">
          <button className="bg-blue-500 text-white px-4 py-2 rounded-lg">
            Create New Event
          </button>
        </Link>
      </div>
    </div>
  );
}
