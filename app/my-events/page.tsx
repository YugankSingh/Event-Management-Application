import Link from "next/link"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import dbConnect from "@/lib/mongodb"
import Registration from "@/models/Registration"

export const dynamic = "force-dynamic"

type PopulatedRegistration = {
	_id: string
	event?: {
		_id: string
		title: string
		description: string
		date: string | Date
		location: string
		imageUrl?: string
	}
}

function renderEventCard(registration: PopulatedRegistration) {
	if (!registration.event) {
		return null
	}

	const event = registration.event
	return (
		<div
			key={event._id.toString()}
			className="relative flex h-full flex-col justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm"
		>
			<Link
				href={`/events/${event._id.toString()}`}
				aria-label={`View details for ${event.title}`}
				className="absolute inset-0 z-10 rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
			/>
			<div className="space-y-4">
				{event.imageUrl && (
					<img
						src={event.imageUrl}
						alt={event.title}
						className="h-40 w-full rounded-2xl object-cover"
					/>
				)}
				<div className="space-y-2">
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h3 className="text-lg font-semibold text-zinc-900">
							{event.title}
						</h3>
						<span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
							{new Date(event.date).toLocaleString()}
						</span>
					</div>
					<p className="text-sm text-zinc-600">{event.location}</p>
					<p className="text-sm text-zinc-600">{event.description}</p>
				</div>
			</div>
		</div>
	)
}

export default async function MyEventsPage() {
	const session = await getServerSession(authOptions)

	if (!session?.user) {
		return (
			<div className="min-h-screen px-4 py-12">
				<div className="mx-auto w-full max-w-3xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
					<h1 className="text-2xl font-semibold text-zinc-900">
						Sign in required
					</h1>
					<p className="mt-2 text-sm text-zinc-500">
						Sign in to view your registered events.
					</p>
					<Link
						href="/auth/signin"
						className="mt-6 inline-flex items-center justify-center rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
					>
						Sign in
					</Link>
				</div>
			</div>
		)
	}

	if (session.user.role !== "user") {
		return (
			<div className="min-h-screen px-4 py-12">
				<div className="mx-auto w-full max-w-3xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
					<h1 className="text-2xl font-semibold text-zinc-900">
						Access restricted
					</h1>
					<p className="mt-2 text-sm text-zinc-500">
						My events is only available for registered users.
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

	const registrations = (await Registration.find({
		user: session.user.id,
	})
		.populate("event")
		.sort({ createdAt: -1 })
		.lean()) as PopulatedRegistration[]

	const now = new Date()
	const validRegistrations = registrations.filter(
		registration => registration.event,
	)
	const upcoming = validRegistrations
		.filter(
			registration => new Date(registration.event!.date) >= now,
		)
		.sort(
			(a, b) =>
				new Date(a.event!.date).getTime() -
				new Date(b.event!.date).getTime(),
		)
	const past = validRegistrations
		.filter(
			registration => new Date(registration.event!.date) < now,
		)
		.sort(
			(a, b) =>
				new Date(b.event!.date).getTime() -
				new Date(a.event!.date).getTime(),
		)

	return (
		<div className="min-h-screen">
			<main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10">
				<section className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
					<h1 className="text-2xl font-semibold text-zinc-900">
						My events
					</h1>
					<p className="mt-2 text-sm text-zinc-500">
						Upcoming and past events you have registered for.
					</p>
				</section>

				<section className="space-y-4">
					<h2 className="text-lg font-semibold text-zinc-900">Upcoming</h2>
					{upcoming.length === 0 ? (
						<div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
							No upcoming registrations yet.
						</div>
					) : (
						<div className="grid gap-6 md:grid-cols-2">
							{upcoming.map(renderEventCard)}
						</div>
					)}
				</section>

				<section className="space-y-4">
					<h2 className="text-lg font-semibold text-zinc-900">Past</h2>
					{past.length === 0 ? (
						<div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
							No past registrations yet.
						</div>
					) : (
						<div className="grid gap-6 md:grid-cols-2">
							{past.map(renderEventCard)}
						</div>
					)}
				</section>
			</main>
		</div>
	)
}
