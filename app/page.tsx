import Link from "next/link"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import dbConnect from "@/lib/mongodb"
import Event from "@/models/Event"
import Registration from "@/models/Registration"
import EventRegistrationForm from "@/app/components/event-registration-form"

export default async function Home() {
	const session = await getServerSession(authOptions)
	await dbConnect()

	const events = await Event.find().sort({ date: 1 }).lean()

	const eventIds = events.map((event: any) => event._id)
	const registrationByEvent = await Registration.aggregate([
		{ $match: { event: { $in: eventIds } } },
		{ $group: { _id: "$event", count: { $sum: 1 } } },
	])
	const registrationMap = new Map(
		registrationByEvent.map((entry: any) => [
			entry._id.toString(),
			entry.count,
		]),
	)

	let registeredEventIds = new Set<string>()
	if (session?.user && session.user.role === "user") {
		const registrations = await Registration.find({ user: session.user.id })
			.select("event")
			.lean()
		registeredEventIds = new Set(
			registrations.map((r: any) => r.event.toString()),
		)
	}

	return (
		<div className="min-h-screen">
			<main className="mx-auto w-full max-w-6xl space-y-8 px-4 py-10">
				<section className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
					<div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
						<div>
							<h2 className="text-2xl font-semibold text-zinc-900">
								Discover upcoming events
							</h2>
							<p className="mt-2 text-sm text-zinc-500">
								Register in one click and keep track of your plans.
							</p>
						</div>
						{!session?.user && (
							<Link
								href="/auth/register"
								className="rounded-2xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:border-zinc-300"
							>
								Create account
							</Link>
						)}
					</div>
				</section>

				<section className="grid gap-6 md:grid-cols-2">
					{events.length === 0 && (
						<div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-8 text-center text-sm text-zinc-500">
							No events published yet.
						</div>
					)}

					{events.map((event: any) => {
						const isRegistered = registeredEventIds.has(event._id.toString())
						const registrationCount =
							registrationMap.get(event._id.toString()) || 0
						const capacity =
							typeof event.capacity === "number" ? event.capacity : null
						const isFull = capacity !== null && registrationCount >= capacity
						const remainingSeats =
							capacity !== null
								? Math.max(capacity - registrationCount, 0)
								: null
						const deadlineTime = event.registrationDeadline
							? new Date(event.registrationDeadline).getTime()
							: null
						const isDeadlinePassed =
							deadlineTime !== null && !Number.isNaN(deadlineTime)
								? Date.now() > deadlineTime
								: false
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
										<div className="text-xs text-zinc-500">
											Filled: {registrationCount}
											{capacity !== null && (
												<span className="ml-2">/ {capacity} capacity</span>
											)}
										</div>
										{capacity !== null && (
											<div className="text-xs text-zinc-500">
												Remaining: {remainingSeats}
											</div>
										)}
									</div>
								</div>

								<div className="relative z-20 mt-6">
									{session?.user && session.user.role === "user" ? (
										<EventRegistrationForm
											eventId={event._id.toString()}
											isRegistered={isRegistered}
											isFull={isFull}
											isDeadlinePassed={isDeadlinePassed}
										/>
									) : session?.user ? (
										<div className="inline-flex w-full items-center justify-center rounded-2xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-600">
											Registered users can register
										</div>
									) : (
										<Link
											href="/auth/signin"
											className="inline-flex w-full items-center justify-center rounded-2xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:border-zinc-300"
										>
											Sign in to register
										</Link>
									)}
								</div>
							</div>
						)
					})}
				</section>
			</main>
		</div>
	)
}
