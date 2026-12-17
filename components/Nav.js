
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { logout } from '../lib/actions'

export default function Nav() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { href: '/', label: 'Quotes' },
    { href: '/quotes/new', label: 'New Quote' },
    { href: '/orders', label: 'Orders' }
  ]

  return (
    <nav className="navbar">
      <div className="nav-container">

        {/* Brand */}
        <Link
          href="/"
          className="nav-brand"
          onClick={() => setMenuOpen(false)}
        >
          <span className="brand-icon">P</span>
          <span>Price Quote System</span>
        </Link>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className={`menu-toggle ${menuOpen ? 'is-open' : ''}`}
          onClick={() => setMenuOpen(prev => !prev)}
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="nav-content"
        >
          <span />
          <span />
          <span />
        </button>

        {/* Navigation Links */}
        <div
          id="nav-content"
          className={`nav-content ${menuOpen ? 'open' : ''}`}
        >
          <div className="nav-links">
            {links.map(link => {
              const isActive = pathname === link.href

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>

          {/* Logout */}
          <form action={logout}>
            <button
              type="submit"
              className="logout-btn"
              onClick={() => setMenuOpen(false)}
            >
              Logout
            </button>
          </form>
        </div>

      </div>
    </nav>
  )
}
