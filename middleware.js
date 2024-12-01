import { NextResponse } from 'next/server';
 
export function middleware(request) {
  const { pathname } = request.nextUrl;
  
  // Get the token from the session cookie
  const token = request.cookies.get('session');

  // If trying to access protected route without token, redirect to login
  // if (pathname.startsWith('/record') && !token) {
  //   return NextResponse.redirect(new URL('/', request.url));
  // }

  // If trying to access login page with token, redirect to record page
  if (pathname === '/' && token) {
    return NextResponse.redirect(new URL('/record', request.url));
  }

  return NextResponse.next();
}
 
export const config = {
  matcher: ['/', '/record/:path*'],
};
