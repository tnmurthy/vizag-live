import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 pb-32 md:pb-12 mt-20 relative z-0">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="text-xl font-black tracking-tighter text-white flex items-center gap-2 mb-4">
              <span className="w-8 h-8 rounded bg-vizag-green text-white flex items-center justify-center text-xs">TL</span>
              VIZAG.LIVE
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              The official hyper-local civic intelligence portal for Vizag citizens. Real-time data, news, and services.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 border border-white/10 text-xs font-bold text-white">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-live" />
              Powered by AI + 45 Sources
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white mb-4 uppercase tracking-widest text-xs">Daily Essentials</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/water" className="hover:text-white transition-colors">Water Supply</Link></li>
              <li><Link href="/power" className="hover:text-white transition-colors">Power Status</Link></li>
              <li><Link href="/transport" className="hover:text-white transition-colors">Transport</Link></li>
              <li><Link href="/market-rates" className="hover:text-white transition-colors">Market Rates</Link></li>
              <li><Link href="/panchang" className="hover:text-white transition-colors">Daily Panchang</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-4 uppercase tracking-widest text-xs">Civic Services</h4>
            <ul className="space-y-2 text-sm">
              <li><Link href="/report" className="hover:text-white transition-colors">Report Issue</Link></li>
              <li><Link href="/councillors" className="hover:text-white transition-colors">Councillors</Link></li>
              <li><Link href="/participate" className="hover:text-white transition-colors">Petitions & Action</Link></li>
              <li><Link href="/jobs" className="hover:text-white transition-colors">Career Intelligence Hub</Link></li>
              <li><Link href="/tech-pulse" className="hover:text-white transition-colors">Tech &amp; AI Pulse</Link></li>
              <li><Link href="/schemes" className="hover:text-white transition-colors">Govt Schemes</Link></li>
              <li><Link href="/advertise" className="hover:text-white transition-colors">Advertise with us</Link></li>
            </ul>
          </div>

          <div>
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
              <div className="flex items-center gap-2 text-red-400 font-bold mb-2">
                <ShieldAlert size={18} />
                Emergency Services
              </div>
              <p className="text-xs text-red-200/70 mb-3">One-tap access to police, medical, and civic emergency response.</p>
              <Link href="/sos" className="inline-block px-4 py-2 bg-red-500 hover:bg-red-600 text-white font-bold rounded-lg text-xs transition-colors w-full text-center">
                Open SOS Dashboard
              </Link>
            </div>
          </div>

        </div>

        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} Vizag.live. Not an official government website.</p>
          <div className="flex gap-4">
            <Link href="/sources" className="hover:text-slate-300">Data Sources</Link>
            <Link href="/privacy" className="hover:text-slate-300">Privacy Policy</Link>
            <Link href="/advertise" className="hover:text-slate-300">Advertise</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
