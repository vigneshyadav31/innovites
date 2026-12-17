import { login } from '../../lib/actions'

export default async function LoginPage({ searchParams }) {
  const { error } = await searchParams

  return (
    <main className="login">
      <h1>Price Quote System</h1>
      {error && <p className="error">{error}</p>}
      <form action={login}>
        <label>
          Username
          <input name="username" required />
        </label>
        <label>
          Password
          <input type="password" name="password" required />
        </label>
        <button>Login</button>
      </form>
      <p>Sample login: staff / staff123</p>
    </main>
  )
}
