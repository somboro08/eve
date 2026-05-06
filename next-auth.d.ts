import { DefaultSession, DefaultUser } from "next-auth";
import { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    user: {
      id: string; // Add id to user in session
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    id: string; // Add id to user
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string; // Add id to JWT token
  }
}
