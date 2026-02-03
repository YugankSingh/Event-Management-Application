import { NextResponse } from "next/server"
import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import dbConnect from "@/lib/mongodb"
import Notification from "@/models/Notification"

export async function POST(request: Request) {
	const session = await getServerSession(authOptions)

	if (!session?.user) {
		return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
	}

	await dbConnect()

	let notificationId: string | null = null
	try {
		const body = await request.json()
		notificationId = body?.notificationId
	} catch {
		notificationId = null
	}

	if (notificationId) {
		await Notification.updateOne(
			{ _id: notificationId, user: session.user.id },
			{ $set: { isRead: true } },
		)
	} else {
		await Notification.updateMany(
			{ user: session.user.id, isRead: false },
			{ $set: { isRead: true } },
		)
	}

	return NextResponse.json({ success: true })
}
