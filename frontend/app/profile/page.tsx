'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getProfile, updateProfile, getSession, fetchSellerBooks, fetchProfileOrders, fetchWishlist } from '../../lib/supabaseHelpers';
import Link from 'next/link';
import { Loader2, User, Mail, MapPin, Phone, Calendar, ShieldCheck, Edit3 } from 'lucide-react';

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ full_name: '', location: '', phone: '' });
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState({ booksListed: 0, booksSold: 0 });
  const [activeTab, setActiveTab] = useState('listings');

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const session = await getSession();
        if (!session) {
          router.push('/auth/login?next=/profile');
          return;
        }

        const data = await getProfile();
        if (data) {
          setProfile(data);
          setFormData({
            full_name: data.full_name || '',
            location: data.location || '',
            phone: data.phone || '',
          });
        }

        // Fetch stats
        const books = await fetchSellerBooks();
        if (books) {
          setStats({
            booksListed: books.length,
            booksSold: books.filter((b: any) => b.status === 'sold').length,
          });
        }
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [router]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(formData);
      setProfile({ ...profile, ...formData });
      setEditing(false);
    } catch (err) {
      console.error('Failed to update profile', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-midnight text-white">
        <Loader2 className="h-10 w-10 animate-spin text-cyan-300" />
      </main>
    );
  }

  if (!profile) return null;

  return (
    <main className="min-h-screen bg-midnight px-6 py-10 text-white">
      <div className="mx-auto max-w-5xl space-y-8">
        
        {/* Profile Header Card */}
        <div className="rounded-[2.5rem] border border-white/10 bg-white/5 p-8 shadow-glow backdrop-blur-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-400/10 rounded-full blur-3xl -mr-20 -mt-20"></div>
          
          <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center">
            {/* Avatar */}
            <div className="h-32 w-32 rounded-full bg-slate-900 border-4 border-slate-950 flex items-center justify-center shadow-xl text-5xl overflow-hidden shrink-0">
              {profile.profile_image ? (
                 <img src={profile.profile_image} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User className="h-12 w-12 text-slate-500" />
              )}
            </div>

            {/* User Info */}
            <div className="flex-1 space-y-4">
              {editing ? (
                <div className="grid gap-4 max-w-md">
                  <div>
                     <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">Full Name</label>
                     <input type="text" value={formData.full_name} onChange={e => setFormData({...formData, full_name: e.target.value})} className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-cyan-300" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                     <div>
                       <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">Location</label>
                       <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-cyan-300" />
                     </div>
                     <div>
                       <label className="text-xs text-slate-400 uppercase tracking-wider mb-1 block">Phone</label>
                       <input type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-900/90 border border-white/10 rounded-xl px-4 py-2 text-white outline-none focus:border-cyan-300" />
                     </div>
                  </div>
                  <div className="flex gap-3 mt-2">
                     <button onClick={handleSave} disabled={saving} className="bg-gradient-to-r from-violet-600 to-cyan-400 text-slate-950 px-6 py-2 rounded-xl font-semibold text-sm transition hover:shadow-glow disabled:opacity-70">
                       {saving ? 'Saving...' : 'Save Changes'}
                     </button>
                     <button onClick={() => setEditing(false)} className="bg-white/5 border border-white/10 px-6 py-2 rounded-xl text-sm transition hover:bg-white/10">
                       Cancel
                     </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3">
                    <h1 className="text-3xl font-bold">{profile.full_name || 'BookMart User'}</h1>
                    {profile.role === 'admin' && (
                       <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 text-xs px-2 py-1 rounded-full font-semibold tracking-wider uppercase">Admin</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-3 text-slate-300 text-sm">
                    <div className="flex items-center gap-2"><Mail className="w-4 h-4 text-cyan-400" /> {profile.email}</div>
                    {profile.location && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-cyan-400" /> {profile.location}</div>}
                    {profile.phone && <div className="flex items-center gap-2"><Phone className="w-4 h-4 text-cyan-400" /> {profile.phone}</div>}
                    <div className="flex items-center gap-2"><Calendar className="w-4 h-4 text-cyan-400" /> Member since {new Date(profile.created_at).getFullYear()}</div>
                  </div>
                  <button onClick={() => setEditing(true)} className="inline-flex items-center gap-2 text-sm text-cyan-300 hover:text-cyan-200 transition bg-cyan-400/10 px-4 py-2 rounded-full">
                     <Edit3 className="w-4 h-4" /> Edit Profile
                  </button>
                </>
              )}
            </div>

            {/* Stats */}
            <div className="flex gap-4 self-stretch shrink-0">
               <div className="bg-slate-950/80 rounded-3xl p-5 flex flex-col justify-center items-center min-w-[110px] border border-white/5">
                  <span className="text-3xl font-bold text-white">{stats.booksListed}</span>
                  <span className="text-xs text-slate-400 uppercase tracking-widest mt-1">Listed</span>
               </div>
               <div className="bg-slate-950/80 rounded-3xl p-5 flex flex-col justify-center items-center min-w-[110px] border border-white/5">
                  <span className="text-3xl font-bold text-emerald-400">{stats.booksSold}</span>
                  <span className="text-xs text-slate-400 uppercase tracking-widest mt-1">Sold</span>
               </div>
            </div>
          </div>
        </div>

        {/* Profile Tabs */}
        <div className="rounded-[2.5rem] border border-white/10 bg-slate-950/80 p-8 shadow-xl">
           <div className="flex gap-6 border-b border-white/10 pb-4 mb-8 overflow-x-auto">
              {[
                { id: 'listings', label: 'My Listings' },
                { id: 'purchases', label: 'Purchases' },
                { id: 'reviews', label: 'Reviews' },
                { id: 'wishlist', label: 'Wishlist' },
              ].map(tab => (
                 <button 
                   key={tab.id} 
                   onClick={() => setActiveTab(tab.id)}
                   className={`text-sm font-semibold whitespace-nowrap px-2 pb-4 -mb-[17px] border-b-2 transition ${activeTab === tab.id ? 'border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400 hover:text-white'}`}
                 >
                   {tab.label}
                 </button>
              ))}
           </div>

           <div className="min-h-[300px]">
              {activeTab === 'listings' && (
                 <div className="text-center text-slate-400 py-12">
                   <p>Manage your listings in the Dashboard.</p>
                   <Link href="/dashboard" className="inline-block mt-4 text-cyan-300 hover:underline">Go to Dashboard</Link>
                 </div>
              )}
              {activeTab === 'purchases' && (
                 <div className="text-center text-slate-400 py-12">
                   <p>Your order history is available in the Dashboard.</p>
                   <Link href="/dashboard" className="inline-block mt-4 text-cyan-300 hover:underline">View Orders</Link>
                 </div>
              )}
              {activeTab === 'reviews' && (
                 <div className="text-center text-slate-400 py-12">
                   <p>You haven't received any reviews yet.</p>
                 </div>
              )}
              {activeTab === 'wishlist' && (
                 <div className="text-center text-slate-400 py-12">
                   <p>Your saved books are in the Wishlist page.</p>
                   <Link href="/wishlist" className="inline-block mt-4 text-cyan-300 hover:underline">View Wishlist</Link>
                 </div>
              )}
           </div>
        </div>

      </div>
    </main>
  );
}
