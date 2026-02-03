import type { NextAuthOptions, DefaultSession } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import dbConnect from "./lib/mongodb"
import User from "./models/User"
import bcrypt from "bcryptjs"

const { NEXTAUTH_SECRET, NEXTAUTH_URL } = process.env

if (!NEXTAUTH_SECRET) {
	throw new Error("Missing NEXTAUTH_SECRET in environment variables.")
}

if (!NEXTAUTH_URL) {
	throw new Error("Missing NEXTAUTH_URL in environment variables.")
}

declare module "next-auth" {
	interface Session {
		user: {
			id: string
			role: string
		} & DefaultSession["user"]
	}
}

export const authOptions: NextAuthOptions = {
	providers: [
		CredentialsProvider({
			credentials: {
				email: { label: "Email", type: "email" },
				password: { label: "Password", type: "password" },
			},
			authorize: async credentials => {
				await dbConnect()
				if (!credentials?.email || !credentials?.password) {
					return null
				}

				const email = String(credentials.email).toLowerCase().trim()
				const user = await User.findOne({ email })

				if (!user) {
					return null
				}

				const isPasswordCorrect = await bcrypt.compare(
					credentials.password as string,
					user.password,
				)

				if (!isPasswordCorrect) {
					return null
				}

				return {
					id: user._id.toString(),
					email: user.email,
					name: user.name,
					role: user.role,
				}
			},
		}),
	],
	callbacks: {
		jwt({ token, user, trigger, session }) {
			if (user) {
				token.role = (user as any).role
				token.id = user.id
				token.name = (user as any).name
				token.email = (user as any).email
			}
			return token
		},
		session({ session, token }) {
			if (session.user) {
				session.user.role = token.role as string
				session.user.id = token.id as string
				session.user.name = token.name as string
				session.user.email = token.email as string
			}
			return session
		},
	},
	pages: {
		signIn: "/auth/signin",
	},
}
