"use client"

import { updateEvent } from "@/app/lib/actions"
import { useActionState, useEffect, useMemo, useRef } from "react"
import { useFormStatus } from "react-dom"
import toast from "react-hot-toast"

type EventEditValues = {
	eventId: string
	title: string
	description: string
	date: string
	location: string
	capacity: number | null
	imageUrl?: string | null
}

const initialState = { error: "", success: "" }

export default function ManagerEventEditForm({
	values,
}: {
	values: EventEditValues
}) {
	const [state, formAction] = useActionState(updateEvent, initialState)
	const lastMessageRef = useRef("")

	const defaultDateValue = useMemo(() => {
		if (!values.date) return ""
		const date = new Date(values.date)
		if (Number.isNaN(date.getTime())) return ""
		return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
			.toISOString()
			.slice(0, 16)
	}, [values.date])

	useEffect(() => {
		const message = state?.error || state?.success || ""
		if (!message || message === lastMessageRef.current) return
		lastMessageRef.current = message
		if (state?.error) {
			toast.error(state.error)
			return
		}
		if (state?.success) {
			toast.success(state.success)
		}
	}, [state])

	return (
		<form
			action={formAction}
			className="space-y-5 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm"
		>
			<div>
				<h2 className="text-xl font-semibold text-zinc-900">Edit event</h2>
				<p className="mt-1 text-sm text-zinc-500">
					Update the details and keep attendees informed.
				</p>
			</div>

			<input type="hidden" name="eventId" value={values.eventId} />

			<div className="grid gap-4 md:grid-cols-2">
				<div className="space-y-2">
					<label className="text-sm font-medium" htmlFor="title">
						Event title
					</label>
					<input
						id="title"
						name="title"
						required
						defaultValue={values.title}
						className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
						placeholder="Quarterly Town Hall"
					/>
				</div>
				<div className="space-y-2">
					<label className="text-sm font-medium" htmlFor="date">
						Date & time
					</label>
					<input
						id="date"
						name="date"
						type="datetime-local"
						required
						defaultValue={defaultDateValue}
						className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
					/>
				</div>
			</div>

			<div className="grid gap-4 md:grid-cols-2">
				<div className="space-y-2">
					<label className="text-sm font-medium" htmlFor="location">
						Location
					</label>
					<input
						id="location"
						name="location"
						required
						defaultValue={values.location}
						className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
						placeholder="Main Auditorium"
					/>
				</div>
				<div className="space-y-2">
					<label className="text-sm font-medium" htmlFor="capacity">
						Capacity
					</label>
					<input
						id="capacity"
						name="capacity"
						required
						type="number"
						min={1}
						defaultValue={values.capacity ?? undefined}
						className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
						placeholder="150"
					/>
				</div>
				<div className="space-y-2">
					<label className="text-sm font-medium" htmlFor="imageUrl">
						Image URL (optional)
					</label>
					<input
						id="imageUrl"
						name="imageUrl"
						type="url"
						defaultValue={values.imageUrl ?? ""}
						className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
						placeholder="https://..."
					/>
				</div>
			</div>

			<div className="space-y-2">
				<label className="text-sm font-medium" htmlFor="description">
					Description
				</label>
				<textarea
					id="description"
					name="description"
					required
					rows={4}
					defaultValue={values.description}
					className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
					placeholder="Describe the event details"
				/>
			</div>

			<SubmitButton />
		</form>
	)
}

function SubmitButton() {
	const { pending } = useFormStatus()

	return (
		<button
			type="submit"
			disabled={pending}
			className="w-full rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-70"
		>
			{pending ? "Saving..." : "Save changes"}
		</button>
	)
}
