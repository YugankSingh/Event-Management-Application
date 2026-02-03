"use client"

import Link from "next/link"
import { useFormState } from "react-dom"
import { registerUser } from "@/app/lib/actions"
import { useEffect, useRef } from "react"
import toast from "react-hot-toast"

const initialState = { error: "" }

export default function RegisterForm() {
	const [state, formAction] = useFormState(registerUser, initialState)
	const lastMessageRef = useRef("")

	useEffect(() => {
		const message = state?.error || ""
		if (!message || message === lastMessageRef.current) return
		lastMessageRef.current = message
		toast.error(message)
	}, [state])

	return (
		<div className="min-h-screen bg-zinc-50 px-4 py-12 text-zinc-900">
			<div className="mx-auto w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
				<div className="mb-8">
					<p className="text-sm font-medium text-indigo-600">Get started</p>
					<h1 className="mt-2 text-3xl font-semibold">Create account</h1>
					<p className="mt-2 text-sm text-zinc-500">
						Choose a role to tailor your experience.
					</p>
				</div>

				<form action={formAction} className="space-y-5">
					<div className="space-y-2">
						<label className="text-sm font-medium" htmlFor="name">
							Full name
						</label>
						<input
							id="name"
							name="name"
							required
							className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
							placeholder="Alex Johnson"
						/>
					</div>

					<div className="space-y-2">
						<label className="text-sm font-medium" htmlFor="email">
							Email
						</label>
						<input
							id="email"
							name="email"
							type="email"
							required
							className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
							placeholder="you@example.com"
						/>
					</div>

					<div className="space-y-2">
						<label className="text-sm font-medium" htmlFor="password">
							Password
						</label>
						<input
							id="password"
							name="password"
							type="password"
							required
							className="w-full rounded-2xl border border-zinc-200 px-4 py-3 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
							placeholder="At least 6 characters"
						/>
					</div>

					<div className="space-y-2">
						<p className="text-sm font-medium">Select role</p>
						<div className="grid grid-cols-2 gap-3">
							<label className="flex cursor-pointer items-center justify-between rounded-2xl border border-zinc-200 px-4 py-3 text-sm transition hover:border-zinc-400">
								<span>User</span>
								<input
									type="radio"
									name="role"
									value="user"
									defaultChecked
									className="h-4 w-4"
								/>
							</label>
							<label className="flex cursor-pointer items-center justify-between rounded-2xl border border-zinc-200 px-4 py-3 text-sm transition hover:border-zinc-400">
								<span>Manager</span>
								<input
									type="radio"
									name="role"
									value="manager"
									className="h-4 w-4"
								/>
							</label>
						</div>
					</div>

					<button
						type="submit"
						className="w-full rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
					>
						Create account
					</button>
				</form>

				<p className="mt-6 text-center text-sm text-zinc-500">
					Already have an account?{" "}
					<Link
						href="/auth/signin"
						className="font-medium text-zinc-900 hover:underline"
					>
						Sign in
					</Link>
				</p>
			</div>
		</div>
	)
}
