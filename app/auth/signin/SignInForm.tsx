"use client"

import Link from "next/link"
import { getSession, signIn } from "next-auth/react"
import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"

export default function SignInForm() {
	const [isLoading, setIsLoading] = useState(false)
	const searchParams = useSearchParams()
	const registered = searchParams.get("registered") === "1"
	const nextParam = searchParams.get("next")

	useEffect(() => {
		if (registered) {
			toast.success("Account created. Please sign in.")
		}
	}, [registered])

	async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
		event.preventDefault()
		setIsLoading(true)

		const formData = new FormData(event.currentTarget)
		const email = String(formData.get("email") || "")
			.toLowerCase()
			.trim()
		const password = String(formData.get("password") || "")

		const result = await signIn("credentials", {
			email,
			password,
			redirect: false,
		})

		setIsLoading(false)

		if (result?.error) {
			toast.error("Invalid email or password.")
			return
		}

		const session = await getSession()
		const role = session?.user?.role
		const destination = nextParam || (role === "manager" ? "/dashboard" : "/")

		toast.success("Signed in successfully.")
		window.location.href = destination
	}

	return (
		<div className="min-h-screen bg-zinc-50 px-4 py-12 text-zinc-900">
			<div className="mx-auto w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm">
				<div className="mb-8">
					<p className="text-sm font-medium text-emerald-600">Welcome back</p>
					<h1 className="mt-2 text-3xl font-semibold">Sign in</h1>
					<p className="mt-2 text-sm text-zinc-500">
						Access your events and registrations.
					</p>
				</div>

				<form onSubmit={onSubmit} className="space-y-5">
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
							placeholder="••••••••"
						/>
					</div>

					<button
						type="submit"
						disabled={isLoading}
						className="w-full rounded-2xl bg-zinc-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-700"
					>
						{isLoading ? "Signing in..." : "Sign in"}
					</button>
				</form>

				<p className="mt-6 text-center text-sm text-zinc-500">
					New here?{" "}
					<Link
						href="/auth/register"
						className="font-medium text-zinc-900 hover:underline"
					>
						Create an account
					</Link>
				</p>
			</div>
		</div>
	)
}
