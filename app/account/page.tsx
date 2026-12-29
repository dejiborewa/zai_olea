import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import { getOrdersByEmail } from '@/lib/data'
import { formatPrice } from '@/lib/utils'

export const metadata = {
  title: 'My Account — Zai Olea',
}

export default async function AccountPage() {
  const session = await getSession()
  // proxy.ts only checks that a session cookie exists; verify it here.
  if (!session) redirect('/login?next=/account')
  const { user } = session

  const orders = await getOrdersByEmail(user.email)

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16">
      <h1 className="text-sm font-semibold tracking-[0.25em] uppercase mb-2">
        My Account
      </h1>
      <p className="text-xs text-muted mb-10">{user.email}</p>

      <h2 className="text-[10px] tracking-[0.2em] uppercase text-muted mb-4">
        Order History
      </h2>

      {!orders || orders.length === 0 ? (
        <p className="text-sm text-muted">No orders yet.</p>
      ) : (
        <div className="flex flex-col gap-6">
          {orders.map((order) => (
            <div
              key={order.paystack_ref}
              className="border border-border p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] tracking-[0.15em] uppercase text-muted">
                    Ref
                  </p>
                  <p className="text-xs font-medium mt-0.5">{order.paystack_ref}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-[0.15em] uppercase text-muted">
                    Date
                  </p>
                  <p className="text-xs mt-0.5">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })
                      : '—'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-[0.15em] uppercase text-muted">
                    Status
                  </p>
                  <p className="text-xs mt-0.5 capitalize">{order.status}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] tracking-[0.15em] uppercase text-muted">
                    Total
                  </p>
                  <p className="text-xs font-medium mt-0.5">
                    {formatPrice(order.total)}
                  </p>
                </div>
              </div>

              <div className="border-t border-border pt-3 flex flex-col gap-1">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-xs">
                    <span className="text-muted">
                      {item.name}
                      {item.size ? ` — ${item.size}` : ''} × {item.quantity}
                    </span>
                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
