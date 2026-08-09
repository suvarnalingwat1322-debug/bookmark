'use client';

const orders = [
  { id: '#BM1023', book: 'Atomic Habits', seller: 'Aarya Sharma', price: 299, date: '2026-08-01', delivery: 'Delivered', payment: 'Paid' },
  { id: '#BM1098', book: 'Sapiens', seller: 'Priya Singh', price: 349, date: '2026-07-28', delivery: 'Out for Delivery', payment: 'Paid' },
];

export default function OrdersPage() {
  return (
    <main className="min-h-screen bg-midnight px-6 py-10 text-white">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl">
          <h1 className="text-4xl font-semibold">My Orders</h1>
          <p className="mt-3 text-slate-400">Track recent purchases and manage order details from BookMart.</p>
        </div>

        <div className="rounded-[2.5rem] border border-white/10 bg-slate-950/80 p-8 shadow-xl shadow-slate-900/30">
          <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/90">
            <table className="min-w-full text-left text-sm text-slate-300">
              <thead className="border-b border-white/10 bg-slate-900/95 text-slate-400">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Book</th>
                  <th className="px-5 py-4">Seller</th>
                  <th className="px-5 py-4">Price</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Payment</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-white/10">
                    <td className="px-5 py-4">{order.id}</td>
                    <td className="px-5 py-4">{order.book}</td>
                    <td className="px-5 py-4">{order.seller}</td>
                    <td className="px-5 py-4">₹{order.price}</td>
                    <td className="px-5 py-4 text-cyan-300">{order.delivery}</td>
                    <td className="px-5 py-4">{order.payment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </main>
  );
}
