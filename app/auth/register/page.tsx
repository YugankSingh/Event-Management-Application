import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import { redirect } from "next/navigation"
import RegisterForm from "./RegisterForm"

export default async function RegisterPage() {
	const session = await getServerSession(authOptions)
	if (session?.user) {
		redirect("/")
	}

	return <RegisterForm />
}
