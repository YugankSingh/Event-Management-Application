"use client"

import { useEffect, useRef } from "react"
import { useFormState } from "react-dom"
import toast from "react-hot-toast"
import { registerForEvent } from "@/app/lib/actions"

const initialState = { error: "", success: "" }

type EventRegistrationFormProps = {
	eventId: string
	isRegistered: boolean
	isFull: boolean
}

export default function EventRegistrationForm({
	eventId,
	isRegistered,
	isFull,
}: EventRegistrationFormProps) {
	const [state, formAction] = useFormState(registerForEvent, initialState)
	const lastMessageRef = useRef("")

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
		<form action={formAction}>
			<input type="hidden" name="eventId" value={eventId} />
			<button
				type="submit"
				disabled={isRegistered || isFull}
				className={`w-full rounded-2xl px-4 py-2 text-sm font-semibold transition ${
					isRegistered || isFull
						? "cursor-not-allowed bg-emerald-100 text-emerald-700"
						: "bg-zinc-900 text-white hover:bg-zinc-800"
				}`}
			>
				{isRegistered ? "Registered" : isFull ? "Event full" : "Register"}
			</button>
		</form>
	)
}
