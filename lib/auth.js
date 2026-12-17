import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function requireLogin() {
  const cookieStore = await cookies()
  if (!cookieStore.get('user')) redirect('/login')
}
