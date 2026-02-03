"use server"

import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import dbConnect from "@/lib/mongodb"
import User from "@/models/User"
import Event from "@/models/Event"
import Registration from "@/models/Registration"
import bcrypt from "bcryptjs"
import { revalidatePath } from "next/cache"
import Notification from "@/models/Notification"
import { redirect } from "next/navigation"

type ActionResult = {
	error?: string
	success?: string
}

export async function registerUser(
	prevState: ActionResult | undefined,
	formData: FormData,
): Promise<ActionResult> {
	const name = String(formData.get("name") || "").trim()
	const email = String(formData.get("email") || "")
		.toLowerCase()
		.trim()
	const password = String(formData.get("password") || "")
	const role = String(formData.get("role") || "user")

	if (!name || !email || !password) {
		return { error: "All fields are required." }
	}

	if (!/[\w.+-]+@[\w.-]+\.[\w-]+/.test(email)) {
		return { error: "Please enter a valid email address." }
	}

	if (password.length < 6) {
		return { error: "Password must be at least 6 characters." }
	}

	if (!["user", "manager"].includes(role)) {
		return { error: "Invalid role selection." }
	}

	await dbConnect()

	const existing = await User.findOne({ email }).lean()
	if (existing) {
		return { error: "An account with this email already exists." }
	}

	const hashedPassword = await bcrypt.hash(password, 10)
	await User.create({ name, email, password: hashedPassword, role })

	if (role === "manager") {
		redirect("/auth/signin?registered=1&next=/dashboard")
	}

	redirect("/auth/signin?registered=1")
}

export async function createEvent(
	prevState: ActionResult | undefined,
	formData: FormData,
): Promise<ActionResult> {
	const session = await getServerSession(authOptions)

	if (!session?.user || session.user.role !== "manager") {
		return { error: "Only managers can create events." }
	}

	const title = String(formData.get("title") || "").trim()
	const description = String(formData.get("description") || "").trim()
	const dateValue = String(formData.get("date") || "").trim()
	const registrationDeadlineValue = String(
		formData.get("registrationDeadline") || "",
	).trim()
	const location = String(formData.get("location") || "").trim()
	const imageUrl = String(formData.get("imageUrl") || "").trim()
	const capacityValue = String(formData.get("capacity") || "").trim()

	if (
		!title ||
		!description ||
		!dateValue ||
		!registrationDeadlineValue ||
		!location ||
		!capacityValue
	) {
		return { error: "Please fill out all required fields." }
	}

	const capacity = Number(capacityValue)
	if (!Number.isFinite(capacity) || capacity < 1) {
		return { error: "Please provide a valid capacity." }
	}

	const date = new Date(dateValue)
	if (Number.isNaN(date.getTime())) {
		return { error: "Please provide a valid date." }
	}
	const registrationDeadline = new Date(registrationDeadlineValue)
	if (Number.isNaN(registrationDeadline.getTime())) {
		return { error: "Please provide a valid registration deadline." }
	}
	if (registrationDeadline.getTime() >= date.getTime()) {
		return {
			error: "Registration deadline must be before the event date.",
		}
	}

	await dbConnect()

	const createdEvent = await Event.create({
		title,
		description,
		date,
		registrationDeadline,
		location,
		imageUrl: imageUrl || undefined,
		capacity,
		createdBy: session.user.id,
	})

	const users = await User.find({ role: "user" }).select("_id").lean()
	if (users.length > 0) {
		await Notification.insertMany(
			users.map(user => ({
				user: user._id,
				event: createdEvent._id,
				title: "New event created",
				message: `${title} is now open for registration.`,
				isRead: false,
			})),
		)
	}

	revalidatePath("/dashboard")
	revalidatePath("/")

	return { success: "Event created successfully." }
}

export async function updateEvent(
	prevState: ActionResult | undefined,
	formData: FormData,
): Promise<ActionResult> {
	const session = await getServerSession(authOptions)

	if (!session?.user || session.user.role !== "manager") {
		return { error: "Only managers can update events." }
	}

	const eventId = String(formData.get("eventId") || "").trim()
	const title = String(formData.get("title") || "").trim()
	const description = String(formData.get("description") || "").trim()
	const dateValue = String(formData.get("date") || "").trim()
	const location = String(formData.get("location") || "").trim()
	const imageUrl = String(formData.get("imageUrl") || "").trim()
	const capacityValue = String(formData.get("capacity") || "").trim()

	if (!eventId) {
		return { error: "Missing event information." }
	}

	if (!title || !description || !dateValue || !location || !capacityValue) {
		return { error: "Please fill out all required fields." }
	}

	const capacity = Number(capacityValue)
	if (!Number.isFinite(capacity) || capacity < 1) {
		return { error: "Please provide a valid capacity." }
	}

	const date = new Date(dateValue)
	if (Number.isNaN(date.getTime())) {
		return { error: "Please provide a valid date." }
	}

	await dbConnect()

	const event = await Event.findOne({
		_id: eventId,
		createdBy: session.user.id,
	}).lean()
	if (!event) {
		return { error: "Event not found." }
	}

	await Event.updateOne(
		{ _id: eventId },
		{
			title,
			description,
			date,
			location,
			imageUrl: imageUrl || undefined,
			capacity,
		},
	)

	revalidatePath("/dashboard")
	revalidatePath(`/dashboard/events/${eventId}`)
	revalidatePath(`/events/${eventId}`)
	revalidatePath("/")

	return { success: "Event updated successfully." }
}

export async function registerForEvent(
	prevState: ActionResult | undefined,
	formData: FormData,
): Promise<ActionResult> {
	const session = await getServerSession(authOptions)

	if (!session?.user || session.user.role !== "user") {
		return { error: "Please sign in as an attendee to register." }
	}

	const eventId = String(formData.get("eventId") || "")
	if (!eventId) {
		return { error: "Missing event information." }
	}

	await dbConnect()

	const event = await Event.findById(eventId)
		.select("capacity registrationDeadline date")
		.lean()
	if (!event) {
		return { error: "Event not found." }
	}

	if (event.registrationDeadline) {
		const deadline = new Date(event.registrationDeadline)
		if (!Number.isNaN(deadline.getTime()) && Date.now() > deadline.getTime()) {
			return { error: "Registration deadline has passed." }
		}
	}

	const registrationCount = await Registration.countDocuments({
		event: eventId,
	})
	if (
		typeof event.capacity === "number" &&
		registrationCount >= event.capacity
	) {
		return { error: "This event is full." }
	}

	try {
		await Registration.create({
			event: eventId,
			user: session.user.id,
		})
	} catch (error: any) {
		if (error?.code === 11000) {
			return { error: "You are already registered." }
		}
		throw error
	}

	revalidatePath("/")
	revalidatePath(`/events/${eventId}`)

	return { success: "Registration confirmed." }
}

export async function deleteEvent(formData: FormData): Promise<ActionResult> {
	const session = await getServerSession(authOptions)

	if (!session?.user || session.user.role !== "manager") {
		return { error: "Only managers can delete events." }
	}

	const eventId = String(formData.get("eventId") || "").trim()
	if (!eventId) {
		return { error: "Missing event information." }
	}

	await dbConnect()

	const event = await Event.findOne({
		_id: eventId,
		createdBy: session.user.id,
	}).lean()
	if (!event) {
		return { error: "Event not found." }
	}

	await Registration.deleteMany({ event: eventId })
	await Event.deleteOne({ _id: eventId })

	revalidatePath("/dashboard")
	revalidatePath("/")
	revalidatePath(`/events/${eventId}`)

	return { success: "Event deleted." }
}
