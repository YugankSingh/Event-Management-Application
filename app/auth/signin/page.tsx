import { getServerSession } from "next-auth/next"
import { authOptions } from "@/auth"
import { redirect } from "next/navigation"
import SignInForm from "./SignInForm"

export default async function SignInPage() {
	const session = await getServerSession(authOptions)
	if (session?.user) {
		redirect("/")
	}

	return <SignInForm />
}
