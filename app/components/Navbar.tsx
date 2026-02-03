import Link from "next/link"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import AuthButtons from "@/app/components/AuthButtons"
import NotificationBell from "@/app/components/NotificationBell"

export default async function Navbar() {
	const session = await getServerSession(authOptions)

	return (
		<header className="border-b border-zinc-200 bg-white">
			<div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4">
				<div className="flex items-center gap-3">
					<div>
						<p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
							Locus Events
						</p>
						<Link href="/" className="text-xl font-semibold text-zinc-900">
							Event Management Hub
						</Link>
					</div>
				</div>
				<div className="flex items-center gap-3">
					{session?.user && <NotificationBell />}
					<AuthButtons
						isAuthenticated={Boolean(session?.user)}
						role={session?.user?.role}
					/>
				</div>
			</div>
		</header>
	)
}
