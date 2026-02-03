import Link from "next/link"
import mongoose from "mongoose"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import { redirect } from "next/navigation"
import dbConnect from "@/lib/mongodb"
import Event from "@/models/Event"
import Registration from "@/models/Registration"
import ManagerEventEditForm from "@/app/dashboard/manager-event-edit-form"
import EventRegistrantsExport from "@/app/dashboard/event-registrants-export"
import { deleteEvent } from "@/app/lib/actions"

export const dynamic = "force-dynamic"

type PageProps = {
	params: { id: string } | Promise<{ id: string }>
}

export default async function ManagerEventPage({ params }: PageProps) {
	const session = await getServerSession(authOptions)
	if (!session?.user || session.user.role !== "manager") {
		return (
			<div className="min-h-screen bg-zinc-50 px-4 py-12">
				<div className="mx-auto w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
					<h1 className="text-2xl font-semibold text-zinc-900">
						Access restricted
					</h1>
					<p className="mt-3 text-sm text-zinc-500">
						This page is available to managers only.
					</p>
					<Link
						href="/dashboard"
						className="mt-6 inline-flex items-center justify-center rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
					>
						Back to dashboard
					</Link>
				</div>
			</div>
		)
	}

	const resolvedParams = await Promise.resolve(params)
	const eventId =
		resolvedParams && typeof resolvedParams.id === "string"
			? resolvedParams.id
			: ""

	if (!mongoose.isValidObjectId(eventId)) {
		return (
			<div className="min-h-screen px-4 py-12">
				<div className="mx-auto w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
					<h1 className="text-2xl font-semibold text-zinc-900">
						Event not found
					</h1>
					<p className="mt-2 text-sm text-zinc-500">
						The event you are looking for does not exist.
					</p>
					<Link
						href="/dashboard"
						className="mt-6 inline-flex items-center justify-center rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
					>
						Back to dashboard
					</Link>
				</div>
			</div>
		)
	}

	await dbConnect()

	const event = await Event.findOne({
		_id: eventId,
		createdBy: session.user.id,
	}).lean()

	if (!event) {
		return (
			<div className="min-h-screen px-4 py-12">
				<div className="mx-auto w-full max-w-2xl rounded-3xl border border-zinc-200 bg-white p-8 text-center shadow-sm">
					<h1 className="text-2xl font-semibold text-zinc-900">
						Event not found
					</h1>
					<p className="mt-2 text-sm text-zinc-500">
						The event you are looking for does not exist.
					</p>
					<Link
						href="/dashboard"
						className="mt-6 inline-flex items-center justify-center rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
					>
						Back to dashboard
					</Link>
				</div>
			</div>
		)
	}

	const registrations = await Registration.find({ event: event._id })
		.populate("user", "name email")
		.sort({ createdAt: -1 })
		.lean()

	const registrants = registrations
		.map(registration => {
			const user = registration.user as { name?: string; email?: string } | null
			if (!user) return null
			return {
				name: user.name || "",
				email: user.email || "",
				registeredAt: registration.createdAt
					? new Date(registration.createdAt).toLocaleString()
					: "",
			}
		})
		.filter(Boolean) as { name: string; email: string; registeredAt: string }[]

	return (
		<div className="min-h-screen px-4 py-10">
			<div className="mx-auto w-full max-w-5xl space-y-8">
				<div className="space-y-2">
					<Link
						href="/dashboard"
						className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
					>
						← Back to dashboard
					</Link>
					<h1 className="text-3xl font-semibold text-zinc-900">Manage event</h1>
					<p className="text-sm text-zinc-500">
						View registrants, export lists, and update event details.
					</p>
				</div>

				<div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
					<div className="space-y-6">
						<div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
							<div className="flex items-start justify-between gap-3">
								<div>
									<h2 className="text-xl font-semibold text-zinc-900">
										{event.title}
									</h2>
									<p className="mt-1 text-sm text-zinc-600">{event.location}</p>
								</div>
								<div className="flex flex-wrap items-center gap-2">
									<EventRegistrantsExport
										eventTitle={event.title}
										registrants={registrants}
									/>
									<form
										action={async formData => {
											"use server"
											await deleteEvent(formData)
											redirect("/dashboard")
										}}
									>
										<input
											type="hidden"
											name="eventId"
											value={event._id.toString()}
										/>
										<button
											type="submit"
											className="rounded-2xl border border-rose-200 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-50"
										>
											Delete event
										</button>
									</form>
								</div>
							</div>
							<div className="mt-4 grid gap-2 text-sm text-zinc-600">
								<div>
									<span className="font-medium text-zinc-700">Date:</span>{" "}
									{new Date(event.date).toLocaleString()}
								</div>
								<div>
									<span className="font-medium text-zinc-700">
										Registrations:
									</span>{" "}
									{registrants.length}
									{typeof event.capacity === "number" && (
										<span className="text-zinc-500">
											{" "}
											/ {event.capacity} capacity
										</span>
									)}
								</div>
							</div>
						</div>

						<div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
							<h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500">
								Registrants
							</h3>
							{registrants.length === 0 ? (
								<p className="mt-3 text-sm text-zinc-500">
									No registrations yet.
								</p>
							) : (
								<ul className="mt-4 space-y-2 text-sm text-zinc-700">
									{registrants.map((registrant, index) => (
										<li
											key={`${registrant.email}-${index}`}
											className="rounded-2xl border border-zinc-200 px-3 py-2"
										>
											<div className="font-medium text-zinc-900">
												{registrant.name}
											</div>
											<div className="text-zinc-500">{registrant.email}</div>
											{registrant.registeredAt && (
												<div className="text-xs text-zinc-400">
													Registered: {registrant.registeredAt}
												</div>
											)}
										</li>
									))}
								</ul>
							)}
						</div>
					</div>

					<ManagerEventEditForm
						values={{
							eventId: event._id.toString(),
							title: event.title,
							description: event.description,
							date: new Date(event.date).toISOString(),
							location: event.location,
							capacity:
								typeof event.capacity === "number" ? event.capacity : null,
							imageUrl: event.imageUrl || "",
						}}
					/>
				</div>
			</div>
		</div>
	)
}
