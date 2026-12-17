import Nav from '../../../components/Nav'
import { requireLogin } from '../../../lib/auth'
import { createQuote } from '../../../lib/actions'
import { getCustomers, getProducts, today } from '../../../lib/quotes'

export default async function NewQuotePage({ searchParams }) {
  await requireLogin()
  const { error } = await searchParams
  const customers = await getCustomers()
  const products = await getProducts()

  return (
    <main>
      <Nav />
      <h1>New Quote</h1>
      {error && <p className="error">{error}</p>}

      <form action={createQuote}>
        <label>
          Customer
          <select name="customerId" defaultValue="" required>
            <option value="" disabled>
              Select customer
            </option>
            {customers.map(customer => (
              <option key={customer._id} value={customer._id}>
                {customer.name}
              </option>
            ))}
          </select>
        </label>

        <label>
          Valid Until
          <input type="date" name="validUntil" min={today()} required />
        </label>

        <table>
          <thead>
            <tr>
              <th>Product</th>
              <th>Price per item (Rs.)</th>
              <th>Qty</th>
            </tr>
          </thead>
          <tbody>
            {products.map(product => (
              <tr key={product._id}>
                <td>{product.name}</td>
                <td>
                  <input type="number" name={`price_${product._id}`} defaultValue={product.price} min="0.01" step="0.01" />
                </td>
                <td>
                  <input type="number" name={`qty_${product._id}`} defaultValue="0" min="0" step="1" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p>Enter a quantity for each product you want in the quote. Leave 0 to skip a product.</p>
        <button>Create Quote</button>
      </form>
    </main>
  )
}
