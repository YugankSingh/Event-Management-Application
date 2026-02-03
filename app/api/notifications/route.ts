import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import dbConnect from "@/lib/mongodb"
import Notification from "@/models/Notification"

export async function GET() {
	const session = await getServerSession(authOptions)

	if (!session?.user) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
	}

	await dbConnect()

	const notifications = await Notification.find({
		user: session.user.id,
	})
		.sort({ createdAt: -1 })
		.limit(20)
		.lean()

	const unreadCount = await Notification.countDocuments({
		user: session.user.id,
		isRead: false,
	})

	return NextResponse.json({
		unreadCount,
		notifications: notifications.map(notification => ({
			id: notification._id.toString(),
			eventId: notification.event?.toString(),
			title: notification.title,
			message: notification.message,
			isRead: notification.isRead,
			createdAt: notification.createdAt,
		})),
	})
}
