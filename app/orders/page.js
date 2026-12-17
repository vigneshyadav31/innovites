import Nav from '../../components/Nav'
import { requireLogin } from '../../lib/auth'
import { formatMoney, getOrders } from '../../lib/quotes'

export default async function OrdersPage() {
  await requireLogin()
  const orders = await getOrders()

  return (
    <main>
      <Nav />
      <h1>Orders</h1>

      {orders.length === 0 ? (
        <p>No orders yet. Orders are created when a quote is accepted.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Order No.</th>
              <th>From Quote</th>
              <th>Customer</th>
              <th>Products</th>
              <th>Total</th>
              <th>Order Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map(order => (
              <tr key={order._id}>
                <td>O{order._id}</td>
                <td>Q{order.quoteId}</td>
                <td>{order.customerName}</td>
                <td>
                  {order.items.map((item, index) => (
                    <div key={index}>
                      {item.name} x {item.qty} @ {formatMoney(item.price)}
                    </div>
                  ))}
                </td>
                <td>{formatMoney(order.total)}</td>
                <td>{order.orderDate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  )
}
