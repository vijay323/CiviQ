import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../utils/api';

function StatCard({ label, value, accent }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/6 p-5 shadow-2xl shadow-black/10 backdrop-blur">
      <p className="text-sm text-slate-400">{label}</p>
      <h2 className={`mt-2 text-4xl font-black ${accent}`}>{value}</h2>
    </div>
  );
}

function Home() {
  const [stats, setStats] = useState({
    total: 0,
    resolved: 0,
    pending: 0,
    high: 0,
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/complaints`);
      const complaints = res.data;

      const total = complaints.length;
      const resolved = complaints.filter((c) => c.status === 'Resolved').length;
      const pending = complaints.filter((c) => c.status !== 'Resolved').length;
      const high = complaints.filter((c) => c.severity === 'High').length;

      setStats({ total, resolved, pending, high });
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="px-4 py-8 lg:px-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <section className="grid gap-6 lg:grid-cols-[1.35fr_0.9fr]">
          <div className="rounded-[32px] border border-white/10 bg-white/6 p-8 shadow-2xl shadow-cyan-950/20 backdrop-blur">
            <div className="mb-6 inline-flex rounded-full border border-cyan-400/25 bg-cyan-400/10 px-4 py-2 text-sm text-cyan-200">
              Real-time civic issue reporting platform
            </div>
            <h1 className="max-w-3xl text-4xl font-black leading-tight text-white md:text-6xl">
              Report city problems faster with a cleaner, smarter CivicEye dashboard.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-slate-300 md:text-lg">
              Track potholes, garbage, drainage and streetlight issues with location-aware reporting, live status flow, map view and admin handling in one place.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/report" className="rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 px-6 py-3 font-semibold text-slate-950 transition hover:scale-[1.02]">
                Report Issue
              </Link>
              <Link to="/complaints" className="rounded-full border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition hover:bg-white/10">
                Explore Complaints
              </Link>
              <Link to="/map" className="rounded-full border border-emerald-400/25 bg-emerald-400/10 px-6 py-3 font-semibold text-emerald-200 transition hover:bg-emerald-400/20">
                Open Map View
              </Link>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-1">
            <StatCard label="Total Complaints" value={stats.total} accent="text-blue-400" />
            <StatCard label="Resolved" value={stats.resolved} accent="text-emerald-400" />
            <StatCard label="Pending" value={stats.pending} accent="text-amber-300" />
            <StatCard label="High Severity" value={stats.high} accent="text-rose-400" />
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[
            { title: 'Citizen Reporting', text: 'Submit issues with photo upload and exact location coordinates.', glow: 'from-blue-500/25 to-cyan-400/10' },
            { title: 'Auto Classification', text: 'Category and severity are generated from complaint details.', glow: 'from-emerald-500/25 to-teal-400/10' },
            { title: 'Lifecycle Tracking', text: 'See Submitted, Verified, Assigned and Resolved progress clearly.', glow: 'from-violet-500/25 to-fuchsia-400/10' },
            { title: 'Admin Control', text: 'Manage complaint flow and update service status from dashboard.', glow: 'from-rose-500/25 to-orange-400/10' },
          ].map((item) => (
            <div key={item.title} className={`rounded-3xl border border-white/10 bg-gradient-to-br ${item.glow} p-6 backdrop-blur`}>
              <h3 className="text-xl font-bold text-white">{item.title}</h3>
              <p className="mt-3 text-sm leading-6 text-slate-300">{item.text}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}

export default Home;
