import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')
  
  switch (action) {
    case 'login':
      return NextResponse.json({ message: 'Login endpoint' })
    case 'register':
      return NextResponse.json({ message: 'Register endpoint' })
    case 'logout':
      return NextResponse.json({ message: 'Logout endpoint' })
    default:
      return NextResponse.json({ message: 'Auth API' })
  }
}

export async function POST(request: Request) {
  const body = await request.json()
  const { action } = body
  
  switch (action) {
    case 'login':
      return NextResponse.json({ 
        success: true, 
        userId: body.userId,
        token: 'mock-jwt-token',
        expiresIn: 3600 
      })
    case 'register':
      return NextResponse.json({ 
        success: true, 
        userId: 1,
        verificationToken: 'mock-token-' + Date.now() 
      })
    case 'logout':
      return NextResponse.json({ success: true, message: 'Logged out' })
    default:
      return NextResponse.json({ success: false, error: 'Unknown action' }, { status: 400 })
  }
}
