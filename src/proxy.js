import { NextResponse } from "next/server"
import jwt from 'jsonwebtoken';

const proxy = async (request) => {
    const cookies = request.cookies
    const token = cookies.get('access_token')?.value
    const authRoutes = ['login', 'register']
    let currentPath = request.nextUrl.pathname.split('/');
    currentPath = currentPath[currentPath.length - 1]


    if (!authRoutes.includes(currentPath) && !token) {
        return NextResponse.redirect(new URL('/auth/login', request.url))
    } else if (authRoutes.includes(currentPath) && token) {
        return NextResponse.redirect(new URL('/', request.url))
    }

    const decoded = jwt.decode(token, process.env.AUTH_SECRET)
    const roles = decoded?.roles || [];
    console.log('ROLES', roles);

    if (roles?.some(r => r.name !== 'admin') && token && currentPath === 'admin' || !roles.length && currentPath === 'admin') {
        return NextResponse.redirect(new URL('/', request.url))
    }

    return NextResponse.next()
}

export default proxy

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico).*)',
    ],
}
