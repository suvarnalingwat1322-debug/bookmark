'use client';
import { useEffect, useState } from 'react';
import { CheckCircle, Loader2, ArrowLeft, ShieldCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getLocalCart, clearLocalCart } from '../../lib/localCart';

const paymentMethods = [
  { id: 'UPI', label: 'UPI', icon: '📱', desc: 'Pay via GPay, PhonePe, Paytm' },
  { id: 'Card', label: 'Credit / Debit Card', icon: '💳', desc: 'Visa, Mastercard, RuPay' },
  { id: 'NetBanking', label: 'Net Banking', icon: '🏦', desc: 'All major banks supported' },
  { id: 'Wallet', label: 'Wallet', icon: '👛', desc: 'Paytm, Mobikwik, FreeCharge' },
  { id: 'COD', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your book arrives' },
];

export default function CheckoutPage() {
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState('UPI');
  const [cartItems, setCartItems] = useState<any[]>([]);
  const [address, setAddress] = useState({ name: '', phone: '', line1: '', city: '', pincode: '' });
  const [placing, setPlacing] = useState(false);
  const [placed, setPlaced] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    setCartItems(getLocalCart());
  }, []);

  const subtotal = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
  const deliveryFee = cartItems.length > 0 ? 49 : 0;
  const discount = cartItems.length > 0 ? Math.floor(subtotal * 0.05) : 0;
  const total = subtotal + deliveryFee - discount;

  const validate = () => {
    const e: Record<string, string> = {};
    if (!address.name.trim()) e.name = 'Full name is required';
    if (!address.phone.trim() || !/^\d{10}$/.test(address.phone)) e.phone = 'Valid 10-digit phone required';
    if (!address.line1.trim()) e.line1 = 'Address is required';
    if (!address.city.trim()) e.city = 'City is required';
    if (!address.pincode.trim() || !/^\d{6}$/.test(address.pincode)) e.pincode = 'Valid 6-digit pincode required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validate()) return;
    setPlacing(true);
    // Simulate payment processing
    await new Promise((r) => setTimeout(r, 2000));
    clearLocalCart();
    setPlaced(true);
    setPlacing(false);
  };

  if (placed) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-midnight px-6 text-white">
        <div className="rounded-full bg-emerald-400/10 p-8">
          <CheckCircle className="h-16 w-16 text-emerald-400" />
        </div>
        <div className="text-center">
          <h1 className="text-4xl font-bold text-white">Order Placed!</h1>
          <p className="mt-3 text-slate-400">Your book{cartItems.length > 1 ? 's are' : ' is'} on the way. Thank you for shopping on BookMart!</p>
        </div>
        <div className="flex gap-4">
          <Link href="/orders" className="rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-4 text-sm font-bold text-slate-950 transition hover:shadow-glow">
            Track Your Order
          </Link>
          <Link href="/browse" className="rounded-3xl border border-white/10 px-6 py-4 text-sm text-slate-300 transition hover:border-cyan-300 hover:text-white">
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-midnight px-6 py-10 text-white">
      <div className="mx-auto max-w-5xl space-y-8">

        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-3xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:border-cyan-300 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        </div>

        <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl">
          <h1 className="text-4xl font-semibold">Checkout</h1>
          <p className="mt-3 text-slate-400">Complete your purchase securely with your preferred payment method.</p>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1fr_.9fr]">

          {/* Left: Delivery address + Payment */}
          <div className="space-y-6">

            {/* Delivery address */}
            <section className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8">
              <h2 className="text-2xl font-semibold">Delivery Address</h2>
              <div className="mt-6 grid gap-4">
                {[
                  { key: 'name', label: 'Full Name', placeholder: 'Asmita Lingwat', type: 'text' },
                  { key: 'phone', label: 'Mobile Number', placeholder: '9876543210', type: 'tel' },
                  { key: 'line1', label: 'Address Line', placeholder: 'Flat 4B, Sunrise Apartments, MG Road', type: 'text' },
                  { key: 'city', label: 'City', placeholder: 'Mumbai', type: 'text' },
                  { key: 'pincode', label: 'Pincode', placeholder: '400001', type: 'text' },
                ].map(({ key, label, placeholder, type }) => (
                  <div key={key}>
                    <label className="mb-1.5 block text-sm text-slate-300">{label}</label>
                    <input
                      type={type}
                      placeholder={placeholder}
                      value={(address as any)[key]}
                      onChange={(e) => setAddress((a) => ({ ...a, [key]: e.target.value }))}
                      className={`w-full rounded-3xl border px-5 py-3.5 bg-slate-900/90 text-white outline-none transition ${
                        errors[key] ? 'border-rose-400' : 'border-white/10 focus:border-cyan-300'
                      }`}
                    />
                    {errors[key] && <p className="mt-1 text-xs text-rose-400">{errors[key]}</p>}
                  </div>
                ))}
              </div>
            </section>

            {/* Payment method */}
            <section className="rounded-[2.5rem] border border-white/10 bg-slate-950/80 p-8">
              <h2 className="text-2xl font-semibold">Payment Method</h2>
              <div className="mt-6 grid gap-3">
                {paymentMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    className={`flex items-center gap-4 rounded-3xl border px-6 py-4 text-left transition ${
                      selectedMethod === method.id
                        ? 'border-cyan-300 bg-cyan-400/10'
                        : 'border-white/10 hover:border-cyan-300/50 hover:bg-white/5'
                    }`}
                  >
                    <span className="text-2xl">{method.icon}</span>
                    <div>
                      <p className="font-semibold text-white">{method.label}</p>
                      <p className="text-xs text-slate-500">{method.desc}</p>
                    </div>
                    <div className={`ml-auto h-4 w-4 rounded-full border-2 ${selectedMethod === method.id ? 'border-cyan-300 bg-cyan-300' : 'border-slate-600'}`} />
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Order summary */}
          <aside className="h-fit rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-xl sticky top-6">
            <h2 className="text-2xl font-semibold">Order Summary</h2>

            {cartItems.length === 0 ? (
              <div className="mt-6 text-center text-slate-400">
                <p>Your cart is empty.</p>
                <Link href="/browse" className="mt-4 inline-block text-sm text-cyan-300 underline">Browse books</Link>
              </div>
            ) : (
              <>
                <div className="mt-6 space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 rounded-2xl bg-slate-950/80 px-4 py-3">
                      <span className="text-2xl">📚</span>
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-medium text-white">{item.title}</p>
                        <p className="text-xs text-slate-500">by {item.author}</p>
                      </div>
                      <span className="font-semibold text-white">₹{item.price}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-6 text-slate-300">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-white">₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span className="text-white">₹{deliveryFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Discount (5%)</span>
                    <span className="text-emerald-400">−₹{discount}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-lg font-bold text-white">Total</span>
                    <span className="text-2xl font-bold text-white">₹{total}</span>
                  </div>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={placing}
                  className="mt-8 flex w-full items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-violet-600 to-cyan-400 px-6 py-4 text-sm font-bold text-slate-950 transition hover:scale-[1.02] hover:shadow-glow disabled:opacity-70"
                >
                  {placing ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Processing payment…</>
                  ) : (
                    <><ShieldCheck className="h-4 w-4" /> Pay ₹{total} Securely</>
                  )}
                </button>

                <p className="mt-4 text-center text-xs text-slate-600">
                  🔒 Payments are encrypted and secured by Razorpay
                </p>
              </>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}
