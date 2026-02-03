import mongoose from "mongoose"

const NotificationSchema = new mongoose.Schema(
	{
		user: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
		event: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "Event",
			required: true,
		},
		title: {
			type: String,
			required: true,
			maxlength: [120, "Title cannot be more than 120 characters"],
		},
		message: {
			type: String,
			required: true,
			maxlength: [280, "Message cannot be more than 280 characters"],
		},
		isRead: {
			type: Boolean,
			default: false,
		},
	},
	{ timestamps: true },
)

NotificationSchema.index({ user: 1, isRead: 1, createdAt: -1 })

export default
	mongoose.models.Notification ||
	mongoose.model("Notification", NotificationSchema)
