"use client"

import { Toaster } from "react-hot-toast"

export default function ToasterProvider() {
	return (
		<Toaster
			position="top-right"
			toastOptions={{
				className:
					"rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-lg",
				duration: 4000,
			}}
		/>
	)
}
