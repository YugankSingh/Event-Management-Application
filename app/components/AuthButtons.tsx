"use client"

import Link from "next/link"
import { signOut } from "next-auth/react"

type AuthButtonsProps = {
	isAuthenticated: boolean
	role?: string | null
}

export default function AuthButtons({
	isAuthenticated,
	role,
}: AuthButtonsProps) {
	if (!isAuthenticated) {
		return (
			<Link
				href="/auth/signin"
				className="rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
			>
				Sign in
			</Link>
		)
	}

	return (
		<>
			{role === "user" && (
				<Link
					href="/my-events"
					className="rounded-2xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:border-zinc-300"
				>
					My events
				</Link>
			)}
			{role === "manager" && (
				<Link
					href="/dashboard"
					className="rounded-2xl border border-zinc-200 px-4 py-2 text-sm font-medium text-zinc-700 hover:border-zinc-300"
				>
					Manager dashboard
				</Link>
			)}
			<button
				type="button"
				onClick={() => signOut({ callbackUrl: "/" })}
				className="rounded-2xl bg-zinc-900 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
			>
				Sign out
			</button>
		</>
	)
}
