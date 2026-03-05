/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building2, 
  CalendarCheck, 
  Images, 
  FileText, 
  MessageCircle,
  Clock,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  Camera,
  Play
} from 'lucide-react';
import { cn, type SholatTiming, type HijriDate, type Kegiatan, type KasEntry, type AlbumItem } from './types';

const URL_KEGIATAN = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRxFNRZAG7LjTNqnyxnuH1QWi1DYR5OO0EyQNCsBSFBXnPc0dmXf14GBK8gG9bK_NX1G2qM7G3O1dPw/pub?gid=0&single=true&output=csv';
const URL_KAS = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRxFNRZAG7LjTNqnyxnuH1QWi1DYR5OO0EyQNCsBSFBXnPc0dmXf14GBK8gG9bK_NX1G2qM7G3O1dPw/pub?gid=474819402&single=true&output=csv';
const URL_ALBUM = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRxFNRZAG7LjTNqnyxnuH1QWi1DYR5OO0EyQNCsBSFBXnPc0dmXf14GBK8gG9bK_NX1G2qM7G3O1dPw/pub?output=csv';

type Tab = 'sholat' | 'kegiatan' | 'album' | 'kas';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('sholat');
  const [sholat, setSholat] = useState<SholatTiming | null>(null);
  const [hijri, setHijri] = useState<HijriDate | null>(null);
  const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
  const [kas, setKas] = useState<KasEntry[]>([]);
  const [album, setAlbum] = useState<AlbumItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        
        // Fetch Sholat
        const resS = await fetch('https://api.aladhan.com/v1/timings?latitude=-7.2575&longitude=112.7521&method=2');
        const dS = await resS.json();
        setSholat({
          Imsak: dS.data.timings.Imsak,
          Subuh: dS.data.timings.Fajr,
          Dzuhur: dS.data.timings.Dhuhr,
          Ashar: dS.data.timings.Asr,
          Maghrib: dS.data.timings.Maghrib,
          Isya: dS.data.timings.Isha,
        });
        setHijri(dS.data.date.hijri);

        // Fetch Kegiatan
        const resK = await fetch(URL_KEGIATAN);
        const csvK = await resK.text();
        const rowsK = csvK.split('\n').slice(1);
        const parsedK: Kegiatan[] = rowsK.map(r => {
          const c = r.split(',');
          return { judul: c[0], tanggal: c[1], waktu: c[2], deskripsi: c[3], gambar: c[4]?.trim() };
        }).filter(k => k.judul);
        setKegiatan(parsedK);

        // Fetch Kas
        const resKas = await fetch(URL_KAS);
        const csvKas = await resKas.text();
        const rowsKas = csvKas.split('\n').slice(1);
        const parsedKas: KasEntry[] = rowsKas.map(r => {
          const c = r.split(',');
          return { 
            tanggal: c[0], 
            keterangan: c[1], 
            masuk: parseInt(c[2]) || 0, 
            keluar: parseInt(c[3]) || 0 
          };
        }).filter(k => k.keterangan);
        setKas(parsedKas);

        // Fetch Album
        const resA = await fetch(URL_ALBUM);
        const csvA = await resA.text();
        const rowsA = csvA.split('\n').slice(1);
        const parsedA: AlbumItem[] = rowsA.map(r => {
          const c = r.split(',');
          return { 
            judul: c[0], 
            url: c[1], 
            tipe: (c[2]?.trim().toLowerCase() === 'video' ? 'video' : 'foto') as 'foto' | 'video'
          };
        }).filter(a => a.url);
        setAlbum(parsedA);

      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const totalSaldo = kas.reduce((acc, curr) => acc + (curr.masuk - curr.keluar), 0);

  const renderContent = () => {
    switch (activeTab) {
      case 'sholat':
        return (
          <motion.div
            key="sholat"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-zinc-100 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 rounded-full -mr-16 -mt-16 opacity-50" />
              <div className="relative">
                {hijri && (
                  <p className="text-emerald-600 font-semibold text-sm tracking-wide mb-2 uppercase">
                    {hijri.day} {hijri.month.en} {hijri.year} H
                  </p>
                )}
                <h2 className="text-3xl font-extrabold text-zinc-800 mb-8">Jadwal Sholat</h2>
                
                <div className="grid gap-3">
                  {sholat ? (
                    Object.entries(sholat).map(([name, time]) => (
                      <div key={name} className="flex justify-between items-center p-4 bg-zinc-50 rounded-2xl border border-zinc-100 transition-all hover:bg-emerald-50 hover:border-emerald-100 group">
                        <span className="font-bold text-zinc-500 group-hover:text-emerald-700">{name}</span>
                        <span className="text-2xl font-black text-emerald-700">{time}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-zinc-400 py-10">Memuat jadwal...</p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        );
      case 'kegiatan':
        return (
          <motion.div
            key="kegiatan"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 mb-4">
              <CalendarCheck className="text-emerald-600" size={24} />
              <h2 className="text-xl font-bold text-zinc-800">Kegiatan Musholla</h2>
            </div>
            {kegiatan.length > 0 ? (
              kegiatan.map((item, i) => (
                <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-zinc-100 group">
                  {item.gambar && (
                    <img 
                      src={item.gambar} 
                      alt={item.judul} 
                      className="w-full h-48 object-cover transition-transform group-hover:scale-105 duration-500"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div className="p-5">
                    <div className="flex justify-between text-[10px] text-emerald-600 font-bold mb-2 uppercase tracking-wider">
                      <span className="flex items-center gap-1"><Clock size={10} /> {item.tanggal}</span>
                      <span>{item.waktu}</span>
                    </div>
                    <h3 className="font-bold text-lg text-zinc-800 mb-2">{item.judul}</h3>
                    <p className="text-sm text-zinc-500 leading-relaxed">{item.deskripsi}</p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center text-zinc-400 py-10">Belum ada kegiatan.</p>
            )}
          </motion.div>
        );
      case 'album':
        return (
          <motion.div
            key="album"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 mb-4">
              <Camera className="text-emerald-600" size={24} />
              <h2 className="text-xl font-bold text-zinc-800">Album Dokumentasi</h2>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {album.length > 0 ? (
                album.map((item, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-zinc-100 group relative">
                    {item.tipe === 'foto' ? (
                      <a href={item.url} target="_blank" rel="noopener noreferrer" className="block">
                        <img 
                          src={item.url} 
                          className="w-full h-32 object-cover transition-transform group-hover:scale-110 duration-500" 
                          alt={item.judul}
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <ArrowUpRight className="text-white" />
                        </div>
                      </a>
                    ) : (
                      <div className="relative">
                        <video className="w-full h-32 object-cover" controls>
                          <source src={item.url} type="video/mp4" />
                        </video>
                        <div className="absolute top-2 right-2 bg-emerald-500 p-1 rounded-full text-white">
                          <Play size={12} fill="currentColor" />
                        </div>
                      </div>
                    )}
                    <p className="p-3 text-[11px] truncate text-center font-semibold text-zinc-700">{item.judul}</p>
                  </div>
                ))
              ) : (
                <p className="col-span-2 text-center text-zinc-400 py-10">Album kosong.</p>
              )}
            </div>
          </motion.div>
        );
      case 'kas':
        return (
          <motion.div
            key="kas"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 mb-4">
              <Wallet className="text-emerald-600" size={24} />
              <h2 className="text-xl font-bold text-zinc-800">Laporan Keuangan</h2>
            </div>
            
            <div className="bg-emerald-600 rounded-3xl p-6 text-white shadow-lg shadow-emerald-200 mb-6 relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 opacity-10">
                <Wallet size={120} />
              </div>
              <p className="text-emerald-100 text-sm font-medium mb-1">Total Saldo Saat Ini</p>
              <h3 className="text-3xl font-black">Rp {totalSaldo.toLocaleString('id-ID')}</h3>
            </div>

            <div className="bg-white rounded-3xl shadow-sm overflow-hidden border border-zinc-100">
              <div className="divide-y divide-zinc-50">
                {kas.length > 0 ? (
                  kas.map((entry, i) => (
                    <div key={i} className="p-4 flex justify-between items-center hover:bg-zinc-50 transition-colors">
                      <div className="flex gap-3 items-center">
                        <div className={cn(
                          "w-10 h-10 rounded-full flex items-center justify-center",
                          entry.masuk > 0 ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-600"
                        )}>
                          {entry.masuk > 0 ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                        </div>
                        <div>
                          <p className="font-bold text-zinc-800 text-sm">{entry.keterangan}</p>
                          <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">{entry.tanggal}</p>
                        </div>
                      </div>
                      <div className={cn(
                        "font-bold text-sm",
                        entry.masuk > 0 ? "text-emerald-600" : "text-rose-600"
                      )}>
                        {entry.masuk > 0 ? `+${entry.masuk.toLocaleString()}` : `-${entry.keluar.toLocaleString()}`}
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="p-10 text-center text-zinc-400">Belum ada transaksi.</p>
                )}
              </div>
            </div>
          </motion.div>
        );
    }
  };

  return (
    <div className="min-h-screen pb-28">
      {/* Header */}
      <header className="bg-emerald-700 text-white pt-10 pb-12 px-6 text-center rounded-b-[3rem] shadow-xl shadow-emerald-900/10 sticky top-0 z-50">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-black tracking-tight mb-1">Musholla Pesona 2</h1>
          <p className="text-[10px] opacity-70 uppercase tracking-[0.2em] font-bold mb-4">Informasi Jemaah Terpadu</p>
          <div className="bg-emerald-800/50 backdrop-blur-sm rounded-2xl p-3 border border-emerald-600/30">
            <p className="text-[10px] font-medium text-emerald-100 leading-relaxed">
              Infaq Bukber: <span className="font-bold text-white">bankjatim - 0322405308</span><br/>
              an. Muryati
            </p>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-md mx-auto px-6 -mt-6 relative z-10">
        <AnimatePresence mode="wait">
          {renderContent()}
        </AnimatePresence>
      </main>

      {/* Floating Action Button */}
      <a 
        href="https://wa.me/6285746240940" 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-24 right-6 bg-emerald-500 text-white w-14 h-14 rounded-2xl shadow-lg shadow-emerald-500/40 flex items-center justify-center z-40 transition-transform hover:scale-110 active:scale-95"
      >
        <MessageCircle size={30} />
      </a>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-zinc-100 shadow-[0_-10px_30px_rgba(0,0,0,0.03)] z-50 px-4 pb-safe">
        <div className="max-w-md mx-auto flex justify-around items-center">
          <NavButton 
            active={activeTab === 'album'} 
            onClick={() => setActiveTab('album')} 
            icon={<Images size={20} />} 
            label="Album" 
          />
          <NavButton 
            active={activeTab === 'kegiatan'} 
            onClick={() => setActiveTab('kegiatan')} 
            icon={<CalendarCheck size={20} />} 
            label="Kegiatan" 
          />
          <NavButton 
            active={activeTab === 'kas'} 
            onClick={() => setActiveTab('kas')} 
            icon={<FileText size={20} />} 
            label="Kas" 
          />
          <NavButton 
            active={activeTab === 'sholat'} 
            onClick={() => setActiveTab('sholat')} 
            icon={<Building2 size={20} />} 
            label="Sholat" 
          />
        </div>
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick} 
      className={cn(
        "py-4 flex flex-col items-center flex-1 transition-all relative",
        active ? "text-emerald-700" : "text-zinc-400"
      )}
    >
      {active && (
        <motion.div 
          layoutId="nav-indicator" 
          className="absolute top-0 w-8 h-1 bg-emerald-700 rounded-full"
        />
      )}
      <div className={cn("transition-transform duration-300", active && "-translate-y-1")}>
        {icon}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider mt-1">{label}</span>
    </button>
  );
}
