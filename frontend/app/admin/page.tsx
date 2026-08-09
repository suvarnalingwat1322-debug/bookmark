'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  checkIsAdmin,
  fetchAllUsers,
  fetchAllBooksForAdmin,
  fetchAllOrdersForAdmin,
  deleteBookAsAdmin
} from '../../lib/supabaseHelpers';
import { Loader2, Users, BookOpen, ShoppingBag, DollarSign, AlertTriangle, ShieldAlert, Trash2 } from 'lucide-react';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  
  const [users, setUsers] = useState<any[]>([]);
  const [books, setBooks] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    const initAdmin = async () => {
      try {
        const isUserAdmin = await checkIsAdmin();
        setIsAdmin(!!isUserAdmin);
        
        if (isUserAdmin) {
          const [u, b, o] = await Promise.all([
            fetchAllUsers(),
            fetchAllBooksForAdmin(),
            fetchAllOrdersForAdmin()
          ]);
          setUsers(u || []);
          setBooks(b || []);
          setOrders(o || []);
        }
      } catch (err) {
        console.error('Admin init failed', err);
        setIsAdmin(false);
      } finally {
        setLoading(false);
      }
    };
    initAdmin();
  }, []);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-midnight text-white">
        <Loader2 className="h-10 w-10 animate-spin text-cyan-300" />
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-midnight text-white">
        <ShieldAlert className="h-16 w-16 text-rose-500" />
        <h1 className="text-3xl font-bold text-white">Access Denied</h1>
        <p className="text-slate-400">You do not have permission to view the admin dashboard.</p>
        <button onClick={() => router.push('/')} className="rounded-3xl bg-white/10 px-6 py-3 hover:bg-white/20 transition">
          Return Home
        </button>
      </main>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
  const activeSellers = new Set(books.map(b => b.seller_id)).size;

  const handleDeleteBook = async (id: string) => {
    if (!confirm('Are you sure you want to delete this book? This action cannot be undone.')) return;
    try {
      await deleteBookAsAdmin(id);
      setBooks(prev => prev.filter(b => b.id !== id));
    } catch (err) {
      alert('Failed to delete book');
    }
  };

  return (
    <main className="min-h-screen bg-midnight px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Header */}
        <div className="rounded-[2.5rem] border border-rose-500/30 bg-rose-500/5 p-8 shadow-glow backdrop-blur-xl">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3">
                 <ShieldAlert className="text-rose-400 h-6 w-6" />
                 <h1 className="text-4xl font-semibold text-rose-100">Admin Control Panel</h1>
              </div>
              <p className="mt-3 text-rose-200/60">Manage users, books, orders, and monitor marketplace health.</p>
            </div>
            <div className="bg-rose-500/20 px-4 py-2 rounded-full border border-rose-500/30 text-rose-300 text-sm font-semibold tracking-wider">
               RESTRICTED AREA
            </div>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
          {/* Sidebar */}
          <aside className="rounded-[2.5rem] border border-white/10 bg-slate-950/80 p-6 h-fit sticky top-6">
            <nav className="space-y-2">
              {[
                { id: 'overview', label: 'Overview' },
                { id: 'users', label: 'Manage Users' },
                { id: 'books', label: 'Manage Books' },
                { id: 'orders', label: 'Manage Orders' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full rounded-2xl px-5 py-4 text-left text-sm transition ${
                    activeTab === tab.id
                      ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                      : 'bg-transparent text-slate-400 border border-transparent hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </aside>
          
          {/* Content */}
          <section className="space-y-8">
            
            {activeTab === 'overview' && (
              <>
                {/* Stats Grid */}
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Total Users', value: users.length, icon: Users, color: 'text-cyan-400', bg: 'bg-cyan-400/10' },
                    { label: 'Total Books', value: books.length, icon: BookOpen, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
                    { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'text-violet-400', bg: 'bg-violet-400/10' },
                    { label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-rose-400', bg: 'bg-rose-400/10' },
                  ].map((stat) => (
                    <div key={stat.label} className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-xl">
                      <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
                        <stat.icon className="h-6 w-6" />
                      </div>
                      <p className="text-3xl font-bold text-white">{stat.value}</p>
                      <p className="mt-1 text-sm text-slate-400">{stat.label}</p>
                    </div>
                  ))}
                </div>

                {/* Additional Insight */}
                <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-8 shadow-xl">
                  <h2 className="text-xl font-semibold mb-6">System Insights</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    <div className="bg-white/5 p-4 rounded-2xl">
                      <p className="text-sm text-slate-400">Active Sellers</p>
                      <p className="text-2xl font-bold mt-1">{activeSellers}</p>
                    </div>
                    <div className="bg-white/5 p-4 rounded-2xl">
                       <p className="text-sm text-slate-400">Avg Order Value</p>
                       <p className="text-2xl font-bold mt-1">₹{orders.length ? Math.round(totalRevenue / orders.length) : 0}</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'users' && (
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-8 shadow-xl overflow-hidden">
                <h2 className="text-2xl font-semibold mb-6">User Management</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-900/50 text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-medium">Name</th>
                        <th className="px-4 py-3 font-medium">Email</th>
                        <th className="px-4 py-3 font-medium">Role</th>
                        <th className="px-4 py-3 font-medium">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {users.map((u) => (
                        <tr key={u.id} className="hover:bg-white/5 transition">
                          <td className="px-4 py-3">{u.full_name || '—'}</td>
                          <td className="px-4 py-3 text-slate-300">{u.email}</td>
                          <td className="px-4 py-3">
                            <span className={`px-2 py-1 rounded text-xs ${u.role === 'admin' ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-800 text-slate-300'}`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-slate-400">{new Date(u.created_at).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'books' && (
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-8 shadow-xl overflow-hidden">
                <h2 className="text-2xl font-semibold mb-6">Book Management</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-900/50 text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-medium">Title</th>
                        <th className="px-4 py-3 font-medium">Seller</th>
                        <th className="px-4 py-3 font-medium">Price</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {books.map((b) => (
                        <tr key={b.id} className="hover:bg-white/5 transition">
                          <td className="px-4 py-4">{b.title}</td>
                          <td className="px-4 py-4 text-slate-300">{b.profiles?.full_name || 'Unknown'}</td>
                          <td className="px-4 py-4">₹{b.price}</td>
                          <td className="px-4 py-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${b.status === 'active' ? 'bg-emerald-400/10 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                              {b.status}
                            </span>
                          </td>
                          <td className="px-4 py-4">
                            <button onClick={() => handleDeleteBook(b.id)} className="text-rose-400 hover:text-rose-300 p-1 bg-rose-400/10 rounded hover:bg-rose-400/20 transition">
                               <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-8 shadow-xl overflow-hidden">
                <h2 className="text-2xl font-semibold mb-6">Order Management</h2>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-900/50 text-slate-400">
                      <tr>
                        <th className="px-4 py-3 font-medium">Order ID</th>
                        <th className="px-4 py-3 font-medium">Amount</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {orders.map((o) => (
                        <tr key={o.id} className="hover:bg-white/5 transition">
                          <td className="px-4 py-4 font-mono text-xs">{o.id}</td>
                          <td className="px-4 py-4 font-medium">₹{o.total_amount}</td>
                          <td className="px-4 py-4">
                             <span className="bg-cyan-400/10 text-cyan-300 px-2 py-1 rounded text-xs uppercase">{o.order_status}</span>
                          </td>
                          <td className="px-4 py-4 text-slate-400">{new Date(o.created_at).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </section>
        </div>
      </div>
    </main>
  );
}
