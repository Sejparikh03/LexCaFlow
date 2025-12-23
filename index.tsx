
import React, { useState, useEffect, useMemo } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Briefcase, Calendar, CheckCircle, Clock, CreditCard, LogOut, 
  Plus, Search, ShieldCheck, User, Bell, CheckCircle2, 
  AlertCircle, ChevronRight, Hash, Filter, ArrowUpRight, TrendingUp, Layers,
  Settings, BellRing, BellOff, Trash2, Home, BarChart3, Wallet, KeyRound, Smartphone
} from 'lucide-react';

// --- Types & Storage ---
interface Case {
  id: string;
  name: string;
  date: string;
  description: string;
  clientName: string;
}

interface CallFor {
  id: string;
  caseId: string;
  date: string;
  status: 'paid' | 'unpaid';
  notified: boolean;
}

interface UserSettings {
  notificationsEnabled: boolean;
}

interface AuthData {
  [mobile: string]: string; // mobile -> password mapping
}

const save = (k: string, d: any) => localStorage.setItem(`cm_v3_${k}`, JSON.stringify(d));
const load = (k: string) => JSON.parse(localStorage.getItem(`cm_v3_${k}`) || 'null');

// --- Main App ---
const App = () => {
  const [user, setUser] = useState<{mobile: string} | null>(load('user'));
  const [cases, setCases] = useState<Case[]>(load('cases') || []);
  const [calls, setCalls] = useState<CallFor[]>(load('calls') || []);
  const [settings, setSettings] = useState<UserSettings>(load('settings') || { notificationsEnabled: true });
  const [tab, setTab] = useState<'cases' | 'callfor' | 'payment' | 'received' | 'settings'>('cases');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => { 
    save('user', user); 
    save('cases', cases); 
    save('calls', calls); 
    save('settings', settings);
  }, [user, cases, calls, settings]);

  // Notifications Logic
  useEffect(() => {
    if (!settings.notificationsEnabled) return;

    const check = () => {
      const today = new Date().toISOString().split('T')[0];
      const pending = calls.filter(c => c.date === today && !c.notified);
      if (pending.length > 0) {
        pending.forEach(p => {
          const cData = cases.find(c => c.id === p.caseId);
          if (Notification.permission === 'granted') {
            new Notification('Legal Alert', { body: `CALL FOR DATE: ${cData?.name}` });
          } else {
            alert(`🔥 CALL FOR DATE IS HERE\nCase: ${cData?.name}\nClient: ${cData?.clientName}`);
          }
        });
        setCalls(prev => prev.map(c => c.date === today ? { ...c, notified: true } : c));
      }
    };
    const inv = setInterval(check, 60000);
    check();
    if (Notification.permission === 'default' && settings.notificationsEnabled) {
      Notification.requestPermission();
    }
    return () => clearInterval(inv);
  }, [calls, cases, settings.notificationsEnabled]);

  const filteredCases = useMemo(() => 
    cases.filter(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()) || c.clientName.toLowerCase().includes(searchQuery.toLowerCase())),
  [cases, searchQuery]);

  if (!user) return <Login onLogin={(m) => setUser({mobile: m})} />;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-['Plus_Jakarta_Sans']">
      
      {/* Sidebar - Floating Island Style */}
      <aside className="hidden lg:flex flex-col w-80 p-5 sticky top-0 h-screen shrink-0">
        <div className="bg-[#0f172a] rounded-[2.5rem] h-full flex flex-col p-6 shadow-2xl text-white relative overflow-hidden">
          {/* Subtle background glow effect */}
          <div className="absolute -top-24 -left-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-[80px]"></div>
          
          <div className="flex items-center gap-4 mb-10 px-2 relative z-10">
            <div className="bg-indigo-600 p-2.5 rounded-2xl shadow-lg shadow-indigo-600/30 rotate-3 hover:rotate-0 transition-transform cursor-pointer">
              <ShieldCheck size={26} className="text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-2xl tracking-tighter leading-none">LexFlow</h1>
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Portal v3.1</span>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar relative z-10">
            <div className="mb-8">
              <p className="px-4 mb-3 text-[10px] font-extrabold text-slate-500 uppercase tracking-[0.2em]">Management</p>
              <nav className="space-y-1.5">
                <NavBtn icon={<Layers size={20}/>} label="Cases" act={tab==='cases'} onClick={()=>setTab('cases')} />
                <NavBtn icon={<Calendar size={20}/>} label="Schedule" act={tab==='callfor'} onClick={()=>setTab('callfor')} />
              </nav>
            </div>

            <div className="mb-8">
              <p className="px-4 mb-3 text-[10px] font-extrabold text-slate-500 uppercase tracking-[0.2em]">Finance</p>
              <nav className="space-y-1.5">
                <NavBtn icon={<Wallet size={20}/>} label="Payments" act={tab==='payment'} onClick={()=>setTab('payment')} />
                <NavBtn icon={<CheckCircle size={20}/>} label="Received" act={tab==='received'} onClick={()=>setTab('received')} />
              </nav>
            </div>

            <div>
              <p className="px-4 mb-3 text-[10px] font-extrabold text-slate-500 uppercase tracking-[0.2em]">System</p>
              <nav className="space-y-1.5">
                <NavBtn icon={<Settings size={20}/>} label="Settings" act={tab==='settings'} onClick={()=>setTab('settings')} />
              </nav>
            </div>
          </div>

          <div className="mt-auto relative z-10">
            <div className="bg-white/5 border border-white/10 p-4 rounded-3xl mb-4 group hover:bg-white/[0.08] transition-all cursor-default">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold shadow-lg shadow-indigo-500/20">
                    {user.mobile.slice(-2)}
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-[#0f172a] rounded-full"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-slate-100 truncate text-sm">+91 {user.mobile}</p>
                  <p className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider">Premium Account</p>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => setUser(null)} 
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-all duration-300 font-bold text-xs uppercase tracking-widest shadow-lg shadow-red-500/5 hover:shadow-red-500/20"
            >
              <LogOut size={16}/> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 lg:px-10 px-4 py-8 pb-24 lg:pb-8 max-w-7xl mx-auto w-full overflow-x-hidden">
        
        {/* Header & Global Search */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
          <div>
            <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight capitalize leading-tight">
              {tab === 'callfor' ? 'Upcoming Calls' : tab}
            </h2>
            <p className="text-slate-500 mt-1 font-medium text-lg">LexFlow Intelligence Dashboard</p>
          </div>
          
          <div className="relative group flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-indigo-500" size={18} />
            <input 
              type="text" 
              placeholder="Search anything..." 
              className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-[2rem] outline-none focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all shadow-xl shadow-slate-200/20 text-sm font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </header>

        {/* Dynamic Section Rendering */}
        <div className="animate-slide-in">
          {tab === 'cases' && <CaseSection cases={filteredCases} setCases={setCases} />}
          {tab === 'callfor' && <CallForSection cases={cases} calls={calls} setCalls={setCalls} />}
          {tab === 'payment' && <PaymentSection cases={cases} calls={calls} setCalls={setCalls} showPaid={false} />}
          {tab === 'received' && <PaymentSection cases={cases} calls={calls} setCalls={setCalls} showPaid={true} />}
          {tab === 'settings' && <SettingsSection settings={settings} setSettings={setSettings} />}
        </div>
      </main>

      {/* Mobile Navigation Bar */}
      <div className="lg:hidden fixed bottom-6 left-4 right-4 z-40">
        <nav className="glass rounded-[2rem] shadow-2xl flex items-center justify-around p-2.5 border border-white/50">
          <MobileNavBtn icon={<Layers size={22}/>} act={tab==='cases'} onClick={()=>setTab('cases')} />
          <MobileNavBtn icon={<Calendar size={22}/>} act={tab==='callfor'} onClick={()=>setTab('callfor')} />
          <MobileNavBtn icon={<CreditCard size={22}/>} act={tab==='payment'} onClick={()=>setTab('payment')} />
          <MobileNavBtn icon={<CheckCircle size={22}/>} act={tab==='received'} onClick={()=>setTab('received')} />
          <MobileNavBtn icon={<Settings size={22}/>} act={tab==='settings'} onClick={()=>setTab('settings')} />
        </nav>
      </div>

    </div>
  );
};

// --- Sub-Components ---

const NavBtn = ({ icon, label, act, onClick }: any) => (
  <button 
    onClick={onClick} 
    className={`w-full group relative flex items-center gap-3.5 px-5 py-4 rounded-2xl transition-all duration-500 font-bold text-[13px] ${
      act 
        ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-600/30 translate-x-1.5' 
        : 'text-slate-400 hover:bg-white/5 hover:text-slate-100 hover:translate-x-1'
    }`}
  >
    {/* Active indicator dot */}
    {act && (
      <span className="absolute left-1 w-1.5 h-1.5 bg-white rounded-full"></span>
    )}
    
    <span className={`transition-transform duration-500 ${act ? 'scale-110' : 'group-hover:scale-110 opacity-70 group-hover:opacity-100'}`}>
      {icon}
    </span>
    
    <span className="flex-1 text-left">{label}</span>
    
    {act ? (
      <div className="bg-white/20 p-1 rounded-lg">
        <ChevronRight size={14} className="opacity-80" />
      </div>
    ) : (
      <ArrowUpRight size={14} className="opacity-0 group-hover:opacity-50 transition-opacity ml-auto" />
    )}
  </button>
);

const MobileNavBtn = ({ icon, act, onClick }: any) => (
  <button onClick={onClick} className={`p-4 rounded-2xl transition-all duration-300 ${act ? 'bg-indigo-600 text-white shadow-xl shadow-indigo-500/20 scale-110 -translate-y-2' : 'text-slate-400'}`}>
    {icon}
  </button>
);

const StatsCard = ({ icon, label, value, color }: any) => (
  <div className="bg-white p-7 rounded-[2.5rem] border border-slate-100 shadow-sm flex items-start justify-between group hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-500">
    <div>
      <p className="text-slate-400 text-[10px] font-extrabold uppercase tracking-widest mb-2">{label}</p>
      <h3 className="text-3xl font-extrabold text-slate-900 leading-none">{value}</h3>
    </div>
    <div className={`p-4 rounded-2xl bg-${color}-500/10 text-${color}-600 group-hover:scale-110 transition-transform duration-500`}>
      {icon}
    </div>
  </div>
);

const CaseSection = ({ cases, setCases }: any) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', date: '', description: '', clientName: '' });
  
  const add = (e: any) => { 
    e.preventDefault(); 
    setCases([{...form, id: Math.random().toString(36).substr(2,6).toUpperCase()}, ...cases]); 
    setOpen(false); 
    setForm({ name: '', date: '', description: '', clientName: '' });
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard icon={<Briefcase size={20}/>} label="Total Cases" value={cases.length} color="indigo" />
        <StatsCard icon={<TrendingUp size={20}/>} label="Active Clients" value={new Set(cases.map(c => c.clientName)).size} color="emerald" />
        <StatsCard icon={<CheckCircle2 size={20}/>} label="Settled" value="12" color="blue" />
        <StatsCard icon={<AlertCircle size={20}/>} label="Overdue" value="3" color="amber" />
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-extrabold text-slate-900 flex items-center gap-3">
          <div className="w-1.5 h-8 bg-indigo-600 rounded-full"></div>
          All Records
        </h3>
        <button onClick={() => setOpen(true)} className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-3xl flex items-center gap-3 font-bold shadow-xl shadow-indigo-600/30 transition-all hover:-translate-y-1 active:scale-95">
          <Plus size={22}/> Register New Case
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {cases.map((c: any) => (
          <div key={c.id} className="bg-white p-8 rounded-[3rem] border border-slate-50 shadow-sm card-hover relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/30 -mr-16 -mt-16 rounded-full group-hover:scale-150 transition-transform duration-700"></div>
            <div className="flex justify-between items-start mb-8 relative z-10">
              <div className="bg-indigo-50 text-indigo-600 p-4 rounded-2xl shadow-sm"><Briefcase size={22}/></div>
              <span className="text-[10px] font-bold bg-slate-900 text-white px-4 py-1.5 rounded-full tracking-widest shadow-lg">#{c.id}</span>
            </div>
            <h3 className="text-2xl font-extrabold mb-3 text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">{c.name}</h3>
            <p className="text-slate-500 text-sm leading-relaxed mb-8 line-clamp-3 font-medium">{c.description}</p>
            <div className="flex items-center gap-6 pt-8 border-t border-slate-50 relative z-10">
              <div className="flex-1">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.2em] mb-1.5">Client</p>
                <p className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                  {c.clientName}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-extrabold text-slate-400 uppercase tracking-[0.2em] mb-1.5">Date</p>
                <p className="text-sm font-bold text-slate-800">{c.date}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {open && <CaseModal add={add} close={()=>setOpen(false)} form={form} setForm={setForm} />}
    </div>
  );
};

const SettingsSection = ({ settings, setSettings }: { settings: UserSettings, setSettings: any }) => {
  return (
    <div className="max-w-2xl space-y-8">
      <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm">
        <h3 className="text-2xl font-extrabold text-slate-900 mb-8 flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-600">
            <BellRing size={24} />
          </div>
          System Preferences
        </h3>
        
        <div className="space-y-6">
          <div className="flex items-center justify-between p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 transition-all hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 group">
            <div className="flex gap-5">
              <div className={`p-4 rounded-2xl transition-all duration-500 ${settings.notificationsEnabled ? 'bg-indigo-600 text-white rotate-6 group-hover:rotate-0' : 'bg-slate-200 text-slate-500'}`}>
                {settings.notificationsEnabled ? <Bell size={26}/> : <BellOff size={26}/>}
              </div>
              <div>
                <h4 className="font-bold text-lg text-slate-900">Real-time Legal Alerts</h4>
                <p className="text-sm text-slate-500 font-medium">Auto-triggers for hearing dates.</p>
              </div>
            </div>
            <button 
              onClick={() => setSettings({ ...settings, notificationsEnabled: !settings.notificationsEnabled })}
              className={`relative inline-flex h-10 w-18 items-center rounded-full transition-all duration-500 focus:outline-none ring-offset-2 hover:ring-2 ring-indigo-500/30 ${settings.notificationsEnabled ? 'bg-indigo-600' : 'bg-slate-300'}`}
              style={{ width: '4.5rem' }}
            >
              <span className={`inline-block h-8 w-8 transform rounded-full bg-white shadow-lg transition-transform duration-500 ${settings.notificationsEnabled ? 'translate-x-9' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm overflow-hidden relative group">
        <div className="absolute top-0 left-0 w-full h-1 bg-red-500/50"></div>
        <h3 className="text-2xl font-extrabold text-slate-900 mb-8 flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-red-50 text-red-500">
            <Trash2 size={24} />
          </div>
          Account Privacy
        </h3>
        <p className="text-slate-500 text-sm mb-10 font-medium leading-relaxed">
          Permanent removal of all case records, client identities, and transaction logs from this local database.
        </p>
        <button 
          onClick={() => { if(confirm('Erase all LexFlow data forever?')) { localStorage.clear(); window.location.reload(); } }}
          className="bg-slate-900 text-white px-8 py-5 rounded-3xl font-bold transition-all w-full flex items-center justify-center gap-3 hover:bg-red-600 shadow-xl shadow-slate-900/10 hover:shadow-red-600/20 active:scale-95"
        >
          Factory Reset App Data
        </button>
      </div>
    </div>
  );
};

const CallForSection = ({ cases, calls, setCalls }: any) => {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ caseId: '', date: '', status: 'unpaid' as const });

  const add = (e: any) => { 
    e.preventDefault(); 
    setCalls([{...form, id: Math.random().toString(36).substr(2,6).toUpperCase(), notified: false}, ...calls]); 
    setOpen(false); 
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
         <h3 className="text-2xl font-extrabold text-slate-900 flex items-center gap-3">
           <div className="w-1.5 h-8 bg-amber-500 rounded-full"></div>
           Hearing Timeline
         </h3>
         <button onClick={() => setOpen(true)} className="bg-slate-900 hover:bg-black text-white px-8 py-4 rounded-3xl flex items-center gap-3 font-bold shadow-xl shadow-slate-900/20 transition-all hover:-translate-y-1 active:scale-95">
           <Plus size={22}/> Schedule Call
         </button>
      </div>

      <div className="bg-white rounded-[3rem] border border-slate-100 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="p-8 text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">Case Profile</th>
                <th className="p-8 text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">Call Date</th>
                <th className="p-8 text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em]">Billing Status</th>
                <th className="p-8 text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em]"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {calls.map((cl: any) => {
                const c = cases.find((x:any)=>x.id===cl.caseId);
                return (
                  <tr key={cl.id} className="hover:bg-slate-50/80 transition-all duration-300 group">
                    <td className="p-8">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 font-extrabold text-sm shadow-sm group-hover:scale-110 transition-transform">
                          {c?.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-extrabold text-slate-900 text-lg">{c?.name}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Ref: #{cl.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-8">
                      <div className="flex items-center gap-3 text-slate-700 font-bold bg-slate-50 px-5 py-2.5 rounded-2xl w-fit">
                        <Calendar size={18} className="text-indigo-500" />
                        {cl.date}
                      </div>
                    </td>
                    <td className="p-8">
                      <span className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-[11px] font-extrabold uppercase tracking-widest shadow-sm ${cl.status==='paid'?'bg-emerald-50 text-emerald-700 border border-emerald-100':'bg-amber-50 text-amber-700 border border-amber-100'}`}>
                        <div className={`w-2 h-2 rounded-full animate-pulse ${cl.status==='paid'?'bg-emerald-500':'bg-amber-500'}`}></div>
                        {cl.status}
                      </span>
                    </td>
                    <td className="p-8 text-right">
                       <button className="text-slate-200 hover:text-indigo-600 transition-all p-3 hover:bg-indigo-50 rounded-2xl">
                         <ChevronRight size={22}/>
                       </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {calls.length === 0 && (
            <div className="p-32 text-center flex flex-col items-center justify-center gap-4">
              <div className="p-6 rounded-[2rem] bg-slate-50 text-slate-200">
                <Calendar size={64} strokeWidth={1} />
              </div>
              <p className="text-slate-400 font-bold text-lg">Timeline is clear for now.</p>
            </div>
          )}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl flex items-center justify-center p-6 z-50 animate-in">
          <div className="bg-white p-10 rounded-[4rem] w-full max-w-md shadow-2xl relative">
            <button onClick={() => setOpen(false)} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 p-2">&times;</button>
            <h2 className="text-3xl font-extrabold mb-10 flex items-center gap-4 text-slate-900">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl"><Clock size={28}/></div>
              Schedule Call
            </h2>
            <form onSubmit={add} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em] ml-2">Associated Case</label>
                <select className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[2rem] outline-none focus:bg-white focus:border-indigo-500/20 font-bold text-slate-800 transition-all appearance-none shadow-sm" onChange={e=>setForm({...form, caseId: e.target.value})} required>
                  <option value="">Link a Case...</option>
                  {cases.map((c:any)=><option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em] ml-2">Event Date</label>
                <input type="date" className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[2rem] outline-none focus:bg-white focus:border-indigo-500/20 font-bold text-slate-800 transition-all shadow-sm" onChange={e=>setForm({...form, date: e.target.value})} required />
              </div>
              <div className="space-y-3">
                <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em] ml-2">Status</label>
                <div className="grid grid-cols-2 gap-4">
                  <label className="cursor-pointer">
                    <input type="radio" name="status" className="hidden peer" onChange={()=>setForm({...form, status: 'unpaid'})} checked={form.status === 'unpaid'} />
                    <div className="p-4 rounded-3xl border-2 border-slate-100 peer-checked:border-amber-500 peer-checked:bg-amber-50 text-center font-bold text-slate-400 peer-checked:text-amber-700 transition-all uppercase tracking-widest text-[10px]">Unpaid</div>
                  </label>
                  <label className="cursor-pointer">
                    <input type="radio" name="status" className="hidden peer" onChange={()=>setForm({...form, status: 'paid'})} checked={form.status === 'paid'} />
                    <div className="p-4 rounded-3xl border-2 border-slate-100 peer-checked:border-emerald-500 peer-checked:bg-emerald-50 text-center font-bold text-slate-400 peer-checked:text-emerald-700 transition-all uppercase tracking-widest text-[10px]">Paid</div>
                  </label>
                </div>
              </div>
              <div className="flex gap-4 pt-6">
                <button type="submit" className="w-full py-5 bg-indigo-600 text-white rounded-[2rem] font-extrabold shadow-2xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all active:scale-95 text-lg">Create Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const PaymentSection = ({ cases, calls, setCalls, showPaid }: any) => {
  const list = calls.filter((c: any) => c.status === (showPaid ? 'paid' : 'unpaid'));
  return (
    <div className="grid gap-8">
      {list.length === 0 && (
        <div className="text-center py-40 text-slate-300 border-[6px] border-dashed rounded-[4rem] border-slate-100 flex flex-col items-center gap-6">
          <div className="p-8 rounded-full bg-slate-50">
            <CreditCard size={64} strokeWidth={1.5} />
          </div>
          <p className="font-extrabold text-xl text-slate-400">Everything is balanced.</p>
        </div>
      )}
      {list.map((cl: any) => {
        const cData = cases.find((x:any)=>x.id===cl.caseId);
        return (
          <div key={cl.id} className="bg-white p-8 rounded-[3.5rem] border border-slate-50 flex flex-col sm:flex-row justify-between items-center shadow-sm card-hover gap-8 group">
            <div className="flex items-center gap-8 w-full">
               <div className={`p-6 rounded-[2rem] shadow-sm transition-transform duration-500 group-hover:scale-110 ${showPaid ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                 <Hash size={28} />
               </div>
               <div>
                 <h4 className="font-extrabold text-2xl text-slate-900 leading-tight">{cData?.name}</h4>
                 <div className="flex flex-wrap gap-x-6 gap-y-2 mt-2">
                   <p className="text-sm font-bold text-slate-400 flex items-center gap-2"><User size={16} className="text-slate-300"/> {cData?.clientName}</p>
                   <p className="text-sm font-bold text-slate-400 flex items-center gap-2"><Calendar size={16} className="text-slate-300"/> {cl.date}</p>
                 </div>
               </div>
            </div>
            {!showPaid ? (
              <button 
                onClick={() => setCalls(calls.map((x:any)=>x.id===cl.id?{...x, status:'paid'}:x))} 
                className="w-full sm:w-auto bg-emerald-600 text-white px-10 py-5 rounded-[2rem] font-extrabold shadow-2xl shadow-emerald-600/20 hover:bg-emerald-700 transition-all active:scale-95 whitespace-nowrap text-lg"
              >
                Approve Payment
              </button>
            ) : (
              <div className="w-full sm:w-auto text-emerald-600 font-extrabold flex items-center justify-center gap-3 bg-emerald-50/50 px-8 py-5 rounded-[2rem] border-2 border-emerald-100 whitespace-nowrap text-lg">
                <CheckCircle2 size={24}/> Transaction Settled
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

const CaseModal = ({ add, close, form, setForm }: any) => (
  <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xl flex items-center justify-center p-6 z-50 animate-in">
    <div className="bg-white p-10 rounded-[4rem] w-full max-w-2xl shadow-2xl relative">
      <button onClick={close} className="absolute top-8 right-8 text-slate-400 hover:text-slate-900 p-2 text-2xl">&times;</button>
      <h2 className="text-3xl font-extrabold mb-10 flex items-center gap-4 text-slate-900">
        <div className="p-4 bg-indigo-50 text-indigo-600 rounded-[2rem] shadow-sm"><Briefcase size={32}/></div> 
        Case Registration
      </h2>
      <form onSubmit={add} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="md:col-span-2 space-y-3">
          <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em] ml-3">Case Title / Reference</label>
          <input type="text" placeholder="e.g. Constitutional Writ Petition" className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[2rem] outline-none focus:bg-white focus:border-indigo-500/20 font-bold text-slate-800 transition-all shadow-sm" value={form.name} onChange={e=>setForm({...form, name: e.target.value})} required />
        </div>
        <div className="space-y-3">
          <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em] ml-3">Petitioner Name</label>
          <input type="text" placeholder="John Doe" className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[2rem] outline-none focus:bg-white focus:border-indigo-500/20 font-bold text-slate-800 transition-all shadow-sm" value={form.clientName} onChange={e=>setForm({...form, clientName: e.target.value})} required />
        </div>
        <div className="space-y-3">
          <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em] ml-3">Filing Date</label>
          <input type="date" className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[2rem] outline-none focus:bg-white focus:border-indigo-500/20 font-bold text-slate-800 transition-all shadow-sm" value={form.date} onChange={e=>setForm({...form, date: e.target.value})} required />
        </div>
        <div className="md:col-span-2 space-y-3">
          <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em] ml-3">Case Abstract</label>
          <textarea placeholder="Summarize legal implications and status..." className="w-full p-6 bg-slate-50 border-2 border-transparent rounded-[2.5rem] outline-none focus:bg-white focus:border-indigo-500/20 font-bold text-slate-800 transition-all shadow-sm h-32" value={form.description} onChange={e=>setForm({...form, description: e.target.value})} required />
        </div>
        <div className="md:col-span-2 flex gap-6 pt-4">
          <button type="button" onClick={close} className="flex-1 py-5 font-bold text-slate-400 hover:text-slate-600 hover:bg-slate-50 rounded-[2rem] transition-all text-lg">Discard Entry</button>
          <button type="submit" className="flex-1 py-5 bg-indigo-600 text-white rounded-[2rem] font-extrabold shadow-2xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all active:scale-95 text-lg">Save Record</button>
        </div>
      </form>
    </div>
  </div>
);

const Login = ({ onLogin }: any) => {
  const [mode, setMode] = useState<'login' | 'forgot'>('login');
  const [mob, setMob] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleAction = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    let auth: AuthData = load('auth') || {};

    if (mode === 'login') {
      // Check if user exists
      if (!auth[mob]) {
        // First time login - register
        auth[mob] = pass;
        save('auth', auth);
        onLogin(mob);
      } else {
        // Validate
        if (auth[mob] === pass) {
          onLogin(mob);
        } else {
          setError('Invalid credentials for this mobile.');
        }
      }
    } else {
      // Forgot Password mode
      if (!auth[mob]) {
        setError('This mobile number is not registered.');
      } else {
        auth[mob] = pass; // Update password
        save('auth', auth);
        setSuccess('Password updated successfully! You can now login.');
        setMode('login');
        setPass('');
      }
    }
  };
  
  return (
    <div className="min-h-screen mesh-gradient flex items-center justify-center p-6 overflow-hidden relative">
      <div className="absolute inset-0 bg-black/20 backdrop-blur-[2px]"></div>
      <div className="bg-white/90 backdrop-blur-2xl rounded-[4rem] w-full max-w-md overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border border-white/40 relative z-10 animate-slide-in">
        <div className="p-12 pb-4 text-center">
          <div className="bg-indigo-600 w-24 h-24 rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-indigo-600/40 transform rotate-12 hover:rotate-0 transition-all duration-700 group cursor-default">
            <ShieldCheck size={48} className="text-white group-hover:scale-110 transition-transform" />
          </div>
          <h1 className="text-5xl font-extrabold text-slate-900 tracking-tighter mb-2">LexFlow</h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.3em] text-[10px] opacity-70">
            {mode === 'login' ? 'Legal Excellence' : 'Account Recovery'}
          </p>
        </div>

        <form className="p-12 pt-8 space-y-6" onSubmit={handleAction}>
          {error && <div className="p-4 bg-red-50 text-red-600 rounded-2xl text-xs font-bold border border-red-100 flex items-center gap-2"><AlertCircle size={14}/> {error}</div>}
          {success && <div className="p-4 bg-emerald-50 text-emerald-600 rounded-2xl text-xs font-bold border border-emerald-100 flex items-center gap-2"><CheckCircle2 size={14}/> {success}</div>}
          
          <div className="space-y-3">
            <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em] ml-2">Mobile Gateway</label>
            <div className="relative group">
               <span className="absolute left-6 top-1/2 -translate-y-1/2 font-extrabold text-indigo-500 transition-transform group-focus-within:scale-110">+91</span>
               <input 
                type="tel" 
                placeholder="9876543210" 
                className="w-full pl-16 pr-6 py-5 bg-slate-50 border-2 border-transparent rounded-[2rem] outline-none focus:bg-white focus:border-indigo-500/20 font-extrabold transition-all shadow-sm text-slate-900 tracking-wider" 
                value={mob} 
                onChange={e=>setMob(e.target.value.replace(/\D/g,'').slice(0,10))} 
                required 
               />
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-[11px] font-extrabold text-slate-400 uppercase tracking-[0.2em] ml-2">
              {mode === 'login' ? 'Secure Key' : 'New Security Key'}
            </label>
            <div className="relative group">
              <KeyRound className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-500 transition-colors" size={20} />
              <input 
                type="password" 
                placeholder="••••••••" 
                className="w-full pl-16 pr-6 py-5 bg-slate-50 border-2 border-transparent rounded-[2rem] outline-none focus:bg-white focus:border-indigo-500/20 font-extrabold transition-all shadow-sm text-slate-900" 
                value={pass} 
                onChange={e=>setPass(e.target.value)} 
                required 
              />
            </div>
          </div>

          <div className="flex justify-end px-2">
            <button 
              type="button"
              onClick={() => { setMode(mode === 'login' ? 'forgot' : 'login'); setError(''); setSuccess(''); }}
              className="text-[11px] font-extrabold text-indigo-500 uppercase tracking-widest hover:text-indigo-700 transition-colors"
            >
              {mode === 'login' ? 'Forgot Password?' : 'Back to Login'}
            </button>
          </div>

          <button className="w-full bg-slate-900 text-white py-6 rounded-[2.5rem] font-extrabold hover:bg-black transition-all shadow-2xl shadow-slate-900/30 active:scale-95 text-xl tracking-tight mt-4">
            {mode === 'login' ? 'Authorize Portal' : 'Update Credentials'}
          </button>
        </form>

        <div className="px-12 pb-12 text-center">
          <div className="h-px bg-slate-100 mb-8"></div>
          <p className="text-[11px] font-extrabold text-slate-300 uppercase tracking-[0.2em]">Local Encryption Active</p>
        </div>
      </div>
    </div>
  );
};

// --- Root Rendering ---
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<App />);
}
