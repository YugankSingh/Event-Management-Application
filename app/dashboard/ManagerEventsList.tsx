"use client"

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

type ManagerEventsListProps = {
	events: ManagerEvent[]
	registrationCounts: Record<string, number>
}

export default function ManagerEventsList({
	events,
	registrationCounts,
}: ManagerEventsListProps) {
	const router = useRouter()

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
							</div>
						</div>
					</div>
				)
			})}
		</div>
	)
}
