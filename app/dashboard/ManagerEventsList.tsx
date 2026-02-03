"use client"

import { useMemo, useState } from "react"
import type { MouseEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export type ManagerEvent = {
	id: string
	title: string
	date: string
	location: string
	imageUrl?: string
	capacity?: number | null
}

type Registrant = { name: string; email: string }

type ManagerEventsListProps = {
	events: ManagerEvent[]
	registrationCounts: Record<string, number>
	registrantsByEvent: Record<string, Registrant[]>
	onDelete: (formData: FormData) => Promise<void>
}

export default function ManagerEventsList({
	events,
	registrationCounts,
	registrantsByEvent,
	onDelete,
}: ManagerEventsListProps) {
	const [openEvents, setOpenEvents] = useState<Record<string, boolean>>({})
	const router = useRouter()

	const toggles = useMemo(() => {
		const map: Record<string, boolean> = {}
		events.forEach(event => {
			map[event.id] = Boolean(openEvents[event.id])
		})
		return map
	}, [events, openEvents])

	const toggleEvent = (eventId: string) => {
		setOpenEvents(prev => ({ ...prev, [eventId]: !prev[eventId] }))
	}

	const handleCardClick = (
		eventId: string,
		event: MouseEvent<HTMLDivElement>,
	) => {
		const target = event.target as HTMLElement
		if (target.closest("a, button, form, input, textarea, select")) {
			return
		}
		router.push(`/dashboard/events/${eventId}`)
	}

	return (
		<div className="mt-6 space-y-4">
			{events.map(event => {
				const registrationCount = registrationCounts[event.id] || 0
				const registrants = registrantsByEvent[event.id] || []
				const isOpen = toggles[event.id]
				return (
					<div
						key={event.id}
						className="cursor-pointer rounded-2xl border border-zinc-200 px-4 py-4 transition hover:border-zinc-300"
						onClick={eventClick => handleCardClick(event.id, eventClick)}
					>
						<div className="flex flex-wrap items-start justify-between gap-3">
							<div className="flex items-start gap-4">
								{event.imageUrl ? (
									<img
										src={event.imageUrl}
										alt={event.title}
										className="h-14 w-14 rounded-xl object-cover"
									/>
								) : (
									<div className="flex h-14 w-14 items-center justify-center rounded-xl bg-zinc-100 text-xs font-semibold uppercase text-zinc-400">
										Evt
									</div>
								)}
								<div>
									<h3 className="text-lg font-semibold text-zinc-900">
										<Link
											href={`/dashboard/events/${event.id}`}
											className="hover:underline"
										>
											{event.title}
										</Link>
									</h3>
									<p className="mt-1 text-sm text-zinc-600">{event.location}</p>
								</div>
							</div>
							<div className="text-right">
								<span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
									{new Date(event.date).toLocaleString()}
								</span>
								<div className="mt-2 text-sm text-zinc-500">
									Registrations: {registrationCount}
									{typeof event.capacity === "number" && (
										<span className="ml-2">/ {event.capacity} capacity</span>
									)}
								</div>
								<form action={onDelete} className="mt-3 flex justify-end">
									<input type="hidden" name="eventId" value={event.id} />
									<button
										type="submit"
										className="rounded-2xl border border-rose-200 px-3 py-1 text-xs font-semibold text-rose-600 transition hover:border-rose-300 hover:bg-rose-50"
									>
										Delete
									</button>
								</form>
							</div>
						</div>

						<div className="mt-4">
							<button
								type="button"
								onClick={() => toggleEvent(event.id)}
								className="rounded-2xl border border-zinc-200 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-zinc-600 hover:border-zinc-300"
							>
								{isOpen ? "Hide registrants" : "View registrants"}
							</button>
						</div>

						{isOpen && (
							<div className="mt-4 rounded-2xl bg-zinc-50 px-4 py-3">
								<p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">
									Registrants
								</p>
								{registrants.length === 0 ? (
									<p className="mt-2 text-sm text-zinc-500">
										No registrations yet.
									</p>
								) : (
									<ul className="mt-2 space-y-1 text-sm text-zinc-700">
										{registrants.map((registrant, index) => (
											<li key={`${event.id}-${index}`}>
												<span className="font-medium text-zinc-900">
													{registrant.name}
												</span>
												<span className="text-zinc-500">
													· {registrant.email}
												</span>
											</li>
										))}
									</ul>
								)}
							</div>
						)}
					</div>
				)
			})}
		</div>
	)
}
