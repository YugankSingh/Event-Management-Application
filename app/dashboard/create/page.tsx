import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import { redirect } from "next/navigation"
import ManagerEventForm from "@/app/dashboard/manager-event-form"

export default async function CreateEventPage() {
	const session = await getServerSession(authOptions)
	if (!session?.user || session.user.role !== "manager") {
		redirect("/")
	}

	return (
		<div className="min-h-screen px-4 py-10">
			<div className="mx-auto w-full max-w-3xl space-y-6">
				<div>
					<p className="text-sm font-medium text-indigo-600">
						Manager dashboard
					</p>
					<h1 className="mt-2 text-3xl font-semibold text-zinc-900">
						Create a new event
					</h1>
					<p className="mt-2 text-sm text-zinc-500">
						Add the event details and publish it immediately.
					</p>
				</div>
				<ManagerEventForm />
			</div>
		</div>
	)
}
