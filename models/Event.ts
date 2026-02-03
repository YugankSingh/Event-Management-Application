import mongoose from "mongoose"

const EventSchema = new mongoose.Schema(
	{
		title: {
			type: String,
			required: [true, "Please provide a title for this event."],
			maxlength: [100, "Title cannot be more than 100 characters"],
		},
		description: {
			type: String,
			required: [true, "Please provide a description."],
		},
		date: {
			type: Date,
			required: [true, "Please provide a date."],
		},
		registrationDeadline: {
			type: Date,
			required: [true, "Please provide a registration deadline."],
			validate: {
				validator: function (value: Date) {
					return !this.date || value < this.date
				},
				message: "Registration deadline must be before the event date.",
			},
		},
		location: {
			type: String,
			required: [true, "Please provide a location."],
		},
		imageUrl: {
			type: String,
			required: false,
		},
		capacity: {
			type: Number,
			required: [true, "Please provide a capacity."],
			min: [1, "Capacity must be at least 1"],
		},
		createdBy: {
			type: mongoose.Schema.Types.ObjectId,
			ref: "User",
			required: true,
		},
	},
	{ timestamps: true },
)

export default mongoose.models.Event || mongoose.model("Event", EventSchema)
