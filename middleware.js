import { NextResponse } from 'next/server';
import { auth } from '@/firebase/config';

export async function middleware(request) {
  // const session = request.cookies.get('session')?.value || '';
  
  // if (!session) {
  //   return NextResponse.redirect(new URL('/', request.url));
  // }

  return NextResponse.next();
}

export const config = {
  matcher: ['/record/:path*', '/library/:path*', '/transcribe/:path*'],
};
