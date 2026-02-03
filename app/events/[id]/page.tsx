import Link from "next/link"
import mongoose from "mongoose"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import dbConnect from "@/lib/mongodb"
import Event from "@/models/Event"
import Registration from "@/models/Registration"
import { registerForEvent } from "@/app/lib/actions"

export const dynamic = "force-dynamic"

export default async function EventDetailsPage({
	params,
}: {
	params: { id: string } | Promise<{ id: string }>
}) {
	const resolvedParams = await Promise.resolve(params)
	const eventId =
		resolvedParams && typeof resolvedParams.id === "string"
			? resolvedParams.id
			: ""
	const session = await getServerSession(authOptions)
	await dbConnect()

	if (!mongoose.isValidObjectId(eventId)) {
		return (
			<div className="min-h-screen px-4 py-12">
				<div className="mx-auto w-full max-w-3xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
					<h1 className="text-2xl font-semibold text-zinc-900">
						Event not found
					</h1>
					<p className="mt-2 text-sm text-zinc-500">
						The event you are looking for does not exist.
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

	const event = await Event.findById(eventId).lean()
	if (!event) {
		return (
			<div className="min-h-screen px-4 py-12">
				<div className="mx-auto w-full max-w-3xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
					<h1 className="text-2xl font-semibold text-zinc-900">
						Event not found
					</h1>
					<p className="mt-2 text-sm text-zinc-500">
						The event you are looking for does not exist.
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

	const registrationCount = await Registration.countDocuments({
		event: event._id,
	})
	const capacity = typeof event.capacity === "number" ? event.capacity : null
	const isFull = capacity !== null && registrationCount >= capacity
	const remainingSeats =
		capacity !== null ? Math.max(capacity - registrationCount, 0) : null
	const deadlineTime = event.registrationDeadline
		? new Date(event.registrationDeadline).getTime()
		: null
	const isDeadlinePassed =
		deadlineTime !== null && !Number.isNaN(deadlineTime)
			? Date.now() > deadlineTime
			: false

	let isRegistered = false
	if (session?.user && session.user.role === "user") {
		const existing = await Registration.findOne({
			event: event._id,
			user: session.user.id,
		})
		isRegistered = Boolean(existing)
	}

	return (
		<div className="min-h-screen px-4 py-10">
			<div className="mx-auto w-full max-w-4xl space-y-8">
				<Link
					href="/"
					className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
				>
					← Back to events
				</Link>

				<div className="rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
					<div className="space-y-4">
						{event.imageUrl && (
							<img
								src={event.imageUrl}
								alt={event.title}
								className="h-64 w-full rounded-2xl object-cover"
							/>
						)}
						<div className="flex flex-wrap items-center justify-between gap-3">
							<h1 className="text-3xl font-semibold text-zinc-900">
								{event.title}
							</h1>
							<span className="text-sm font-medium text-zinc-500">
								{new Date(event.date).toLocaleString()}
							</span>
						</div>
						<p className="text-sm text-zinc-600">{event.location}</p>
						<p className="text-base text-zinc-600">{event.description}</p>
						<div className="rounded-2xl bg-zinc-50 px-4 py-3 text-sm text-zinc-600">
							<div>
								Filled: {registrationCount}
								{capacity !== null && (
									<span className="ml-2 text-zinc-500">
										/ {capacity} capacity
									</span>
								)}
							</div>
							{capacity !== null && (
								<div className="mt-1 text-zinc-600">
									Remaining: {remainingSeats}
								</div>
							)}
							{event.registrationDeadline && (
								<div className="mt-1 text-zinc-600">
									Registration deadline:{" "}
									{new Date(event.registrationDeadline).toLocaleString()}
								</div>
							)}
						</div>
					</div>
				</div>

				<div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
					{session?.user && session.user.role === "user" ? (
						<form
							action={async formData => {
								"use server"
								await registerForEvent(undefined, formData)
							}}
						>
							<input
								type="hidden"
								name="eventId"
								value={event._id.toString()}
							/>
							<button
								type="submit"
								disabled={isRegistered || isFull || isDeadlinePassed}
								className={`w-full rounded-2xl px-4 py-2 text-sm font-semibold transition ${
									isRegistered || isFull || isDeadlinePassed
										? "cursor-not-allowed bg-emerald-100 text-emerald-700"
										: "bg-zinc-900 text-white hover:bg-zinc-800"
								}`}
							>
								{isRegistered
									? "Registered"
									: isFull
										? "Event full"
										: isDeadlinePassed
											? "Registration closed"
											: "Register"}
							</button>
						</form>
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
		</div>
	)
}
