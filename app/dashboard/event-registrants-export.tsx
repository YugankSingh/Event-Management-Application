"use client"

type Registrant = {
	name: string
	email: string
	registeredAt?: string
}

function escapeCsvValue(value: string) {
	const needsQuotes = /[",\n]/.test(value)
	const escaped = value.replace(/"/g, '""')
	return needsQuotes ? `"${escaped}"` : escaped
}

export default function EventRegistrantsExport({
	eventTitle,
	registrants,
}: {
	eventTitle: string
	registrants: Registrant[]
}) {
	const handleExport = () => {
		const header = ["Name", "Email", "Registered At"]
		const rows = registrants.map(registrant => [
			escapeCsvValue(registrant.name || ""),
			escapeCsvValue(registrant.email || ""),
			escapeCsvValue(registrant.registeredAt || ""),
		])
		const csv = [header, ...rows].map(row => row.join(",")).join("\n")

		const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
		const url = URL.createObjectURL(blob)
		const link = document.createElement("a")
		const safeTitle = eventTitle
			.toLowerCase()
			.replace(/\s+/g, "-")
			.replace(/[^a-z0-9-]/g, "")
			.slice(0, 60)
		link.href = url
		link.download = `${safeTitle || "event"}-registrants.csv`
		document.body.appendChild(link)
		link.click()
		document.body.removeChild(link)
		URL.revokeObjectURL(url)
	}

	return (
		<button
			type="button"
			onClick={handleExport}
			disabled={registrants.length === 0}
			className="rounded-2xl border border-zinc-200 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-300 disabled:cursor-not-allowed disabled:opacity-60"
		>
			Export CSV
		</button>
	)
}
