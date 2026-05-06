'use server'
import { cookies } from "next/headers"

export const handleLogout = async () => {
    (await cookies()).delete('refresh_token');
    (await cookies()).delete('access_token');
}