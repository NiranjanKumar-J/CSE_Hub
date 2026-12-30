import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { connectMongoDB } from "./mongodb";
import User from "../models/User";
import bcrypt from "bcryptjs";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: { email: { label: "Email", type: "email" }, password: { label: "Password", type: "password" } },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const email = credentials.email.trim().toLowerCase();
        const password = credentials.password;
        try {
          await connectMongoDB();
          const user = await User.findOne({ email });
          if (!user) return null; 
          
          const passwordsMatch = await bcrypt.compare(password, user.password);
          if (!passwordsMatch) return null; 
          
          return { id: String(user._id), name: user.name, email: user.email };
        } catch {
          console.error("Authentication failed");
          return null;
        }
      }
    })
  ],
  session: { strategy: "jwt" },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { 
    signIn: "/login" 
  },
};

