import Link from "next/link"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import dbConnect from "@/lib/mongodb"
import Event from "@/models/Event"
import Registration from "@/models/Registration"
import { deleteEvent } from "@/app/lib/actions"
import ManagerEventsList, {
	ManagerEvent,
} from "@/app/dashboard/ManagerEventsList"

export default async function DashboardPage() {
	const session = await getServerSession(authOptions)

	if (!session?.user || session.user.role !== "manager") {
		return (
			<div className="min-h-screen bg-zinc-50 px-4 py-12">
				<div className="mx-auto w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
					<h1 className="text-2xl font-semibold text-zinc-900">
						Access restricted
					</h1>
					<p className="mt-3 text-sm text-zinc-500">
						This dashboard is available to managers only.
					</p>
					<Link
						href="/"
						className="mt-6 inline-flex items-center justify-center rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
					>
						Back to events
					</Link>
				</div>
			</div>
		)
	}

	await dbConnect()
	const events = await Event.find({ createdBy: session.user.id })
		.sort({ date: 1 })
		.lean()

	const eventIds = events.map((event: any) => event._id)
	const totalRegistrations = await Registration.countDocuments({
		event: { $in: eventIds },
	})

	const recentRegistrationBuckets = await Registration.aggregate([
		{ $match: { event: { $in: eventIds } } },
		{
			$group: {
				_id: {
					$dateToString: { format: "%Y-%m-%d", date: "$createdAt" },
				},
				count: { $sum: 1 },
			},
		},
		{ $sort: { _id: -1 } },
		{ $limit: 7 },
	])

	const registrationByEvent = await Registration.aggregate([
		{ $match: { event: { $in: eventIds } } },
		{ $group: { _id: "$event", count: { $sum: 1 } } },
	])

	const registrations = await Registration.find({ event: { $in: eventIds } })
		.populate("user", "name email")
		.select("event user")
		.lean()

	const registrationMap = new Map(
		registrationByEvent.map((entry: any) => [
			entry._id.toString(),
			entry.count,
		]),
	)
	const registrantsMap = new Map<string, { name: string; email: string }[]>()
	registrations.forEach((registration: any) => {
		const eventId = registration.event.toString()
		const user = registration.user
		if (!user) return
		const existing = registrantsMap.get(eventId) || []
		existing.push({ name: user.name, email: user.email })
		registrantsMap.set(eventId, existing)
	})

	const serializedEvents: ManagerEvent[] = events.map((event: any) => ({
		id: event._id.toString(),
		title: event.title,
		date: new Date(event.date).toISOString(),
		location: event.location,
		imageUrl: event.imageUrl || undefined,
		capacity: typeof event.capacity === "number" ? event.capacity : undefined,
	}))

	const registrationCounts = Object.fromEntries(
		Array.from(registrationMap.entries()),
	)

	const registrantsByEvent: Record<string, { name: string; email: string }[]> =
		Object.fromEntries(Array.from(registrantsMap.entries()))

	return (
		<div className="min-h-screen px-4 py-10">
			<div className="mx-auto w-full max-w-5xl space-y-8">
				<div className="flex flex-col gap-2">
					<p className="text-sm font-medium text-indigo-600">
						Manager dashboard
					</p>
					<div className="flex flex-wrap items-center justify-between gap-4">
						<h1 className="text-3xl font-semibold text-zinc-900">
							Your events
						</h1>
						<div className="flex items-center gap-3">
							<Link
								href="/"
								className="rounded-2xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:border-zinc-300"
							>
								View public listing
							</Link>
							<Link
								href="/dashboard/create"
								className="rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
							>
								Create event
							</Link>
						</div>
					</div>
				</div>

				<div className="grid gap-4 md:grid-cols-3">
					<div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
						<p className="text-sm text-zinc-500">Total events</p>
						<p className="mt-2 text-3xl font-semibold text-zinc-900">
							{events.length}
						</p>
					</div>
					<div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
						<p className="text-sm text-zinc-500">Total registrations</p>
						<p className="mt-2 text-3xl font-semibold text-zinc-900">
							{totalRegistrations}
						</p>
					</div>
					<div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
						<p className="text-sm text-zinc-500">Avg. per event</p>
						<p className="mt-2 text-3xl font-semibold text-zinc-900">
							{events.length === 0
								? 0
								: Math.round(totalRegistrations / events.length)}
						</p>
					</div>
				</div>

				<div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
					<h2 className="text-xl font-semibold text-zinc-900">
						Recent registrations
					</h2>
					<p className="mt-1 text-sm text-zinc-500">Last 7 days overview</p>
					{recentRegistrationBuckets.length === 0 ? (
						<p className="mt-4 text-sm text-zinc-500">No registrations yet.</p>
					) : (
						<div className="mt-4 space-y-2">
							{recentRegistrationBuckets.map((bucket: any) => (
								<div
									key={bucket._id}
									className="flex items-center justify-between text-sm"
								>
									<span className="text-zinc-600">{bucket._id}</span>
									<span className="font-semibold text-zinc-900">
										{bucket.count}
									</span>
								</div>
							))}
						</div>
					)}
				</div>

				<div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
					<div className="flex items-center justify-between">
						<h2 className="text-xl font-semibold text-zinc-900">
							Published events
						</h2>
						<span className="text-sm text-zinc-500">{events.length} total</span>
					</div>

					{events.length === 0 ? (
						<p className="mt-4 text-sm text-zinc-500">
							You have not created any events yet.
						</p>
					) : (
						<ManagerEventsList
							events={serializedEvents}
							registrationCounts={registrationCounts}
							registrantsByEvent={registrantsByEvent}
							onDelete={async formData => {
								"use server"
								await deleteEvent(formData)
							}}
						/>
					)}
				</div>
			</div>
		</div>
	)
}
