"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { Bell } from "lucide-react"

type NotificationItem = {
	id: string
	eventId?: string
	title: string
	message: string
	isRead: boolean
	createdAt: string
}

export default function NotificationBell() {
	const [open, setOpen] = useState(false)
	const [unreadCount, setUnreadCount] = useState(0)
	const [notifications, setNotifications] = useState<NotificationItem[]>([])
	const containerRef = useRef<HTMLDivElement | null>(null)

	const loadNotifications = async () => {
		try {
			const res = await fetch("/api/notifications", {
				cache: "no-store",
			})
			if (!res.ok) return
			const data = await res.json()
			setUnreadCount(data.unreadCount || 0)
			setNotifications(Array.isArray(data.notifications) ? data.notifications : [])
		} catch {
			// ignore
		}
	}

	useEffect(() => {
		loadNotifications()
	}, [])

	useEffect(() => {
		const handleClick = (event: MouseEvent) => {
			if (!containerRef.current) return
			if (!containerRef.current.contains(event.target as Node)) {
				setOpen(false)
			}
		}
		document.addEventListener("mousedown", handleClick)
		return () => document.removeEventListener("mousedown", handleClick)
	}, [])

	useEffect(() => {
		if (!open || unreadCount === 0) return
		const markRead = async () => {
			try {
				await fetch("/api/notifications/mark-read", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({}),
				})
				setUnreadCount(0)
				setNotifications(prev =>
					prev.map(item => ({ ...item, isRead: true })),
				)
			} catch {
				// ignore
			}
		}
		markRead()
	}, [open, unreadCount])

	return (
		<div className="relative" ref={containerRef}>
			<button
				type="button"
				aria-label="Notifications"
				onClick={() => setOpen(value => !value)}
				className="relative inline-flex h-10 w-10 items-center justify-center rounded-2xl border border-zinc-200 text-zinc-700 transition hover:border-zinc-300"
			>
				<Bell className="h-5 w-5" />
				{unreadCount > 0 && (
					<span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
				)}
			</button>
			{open && (
				<div className="absolute right-0 z-20 mt-3 w-80 rounded-2xl border border-zinc-200 bg-white p-3 shadow-lg">
					<div className="flex items-center justify-between px-2 pb-2">
						<p className="text-sm font-semibold text-zinc-900">Notifications</p>
						<button
							type="button"
							className="text-xs font-medium text-zinc-500"
							onClick={loadNotifications}
						>
							Refresh
						</button>
					</div>
					<div className="max-h-72 space-y-2 overflow-y-auto">
						{notifications.length === 0 ? (
							<div className="rounded-xl bg-zinc-50 px-3 py-4 text-sm text-zinc-500">
								No notifications yet.
							</div>
						) : (
							notifications.map(item => (
								<Link
									key={item.id}
									href={item.eventId ? `/events/${item.eventId}` : "/"}
									className="block rounded-xl border border-transparent bg-white px-3 py-3 text-left transition hover:border-zinc-200"
								>
									<p className="text-sm font-semibold text-zinc-900">
										{item.title}
									</p>
									<p className="mt-1 text-xs text-zinc-600">
										{item.message}
									</p>
									<p className="mt-2 text-xs text-zinc-400">
										{new Date(item.createdAt).toLocaleString()}
									</p>
								</Link>
							))
						)}
					</div>
				</div>
			)}
		</div>
	)
}
