import Nav from '../components/Nav'
import { requireLogin } from '../lib/auth'
import { acceptQuote, rejectQuote } from '../lib/actions'
import { formatMoney, getQuotes } from '../lib/quotes'

export default async function QuotesPage({ searchParams }) {
  await requireLogin()
  const { error, message } = await searchParams
  const quotes = await getQuotes()

  return (
    <main>
      <Nav />
      <h1>Quotes</h1>
      {error && <p className="error">{error}</p>}
      {message && <p className="message">{message}</p>}

      {quotes.length === 0 ? (
        <p>No quotes yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Quote No.</th>
              <th>Customer</th>
              <th>Products</th>
              <th>Total</th>
              <th>Valid Until</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map(quote => (
              <tr key={quote._id}>
                <td>Q{quote._id}</td>
                <td>{quote.customerName}</td>
                <td>
                  {quote.items.map((item, index) => (
                    <div key={index}>
                      {item.name} x {item.qty} @ {formatMoney(item.price)}
                    </div>
                  ))}
                </td>
                <td>{formatMoney(quote.total)}</td>
                <td>{quote.validUntil}</td>
                <td className={quote.status}>{quote.status}</td>
                <td>
                  {quote.status === 'Open' && (
                    <>
                      <form action={acceptQuote}>
                        <input type="hidden" name="id" value={quote._id} />
                        <button>Accept</button>
                      </form>
                      <form action={rejectQuote}>
                        <input type="hidden" name="id" value={quote._id} />
                        <button>Reject</button>
                      </form>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
