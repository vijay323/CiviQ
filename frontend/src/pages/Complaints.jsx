import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL, getImageUrl } from '../utils/api';

const steps = ['Submitted', 'Verified', 'Assigned', 'Resolved'];

function Complaints() {
  const [complaints, setComplaints] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/complaints`);
      setComplaints(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const filteredComplaints = complaints.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === '' || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  return (
    <div className="px-4 py-8 lg:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <h2 className="text-3xl font-black text-white md:text-4xl">All Complaints</h2>
          <p className="mt-2 text-slate-400">Browse reported issues, their severity and current progress.</p>

          <div className="mt-6 grid gap-3 md:grid-cols-[1fr_220px]">
            <input
              type="text"
              placeholder="Search by title, description or category"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none ring-0 placeholder:text-slate-500"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white outline-none"
            >
              <option value="">All Status</option>
              <option value="Submitted">Submitted</option>
              <option value="Verified">Verified</option>
              <option value="Assigned">Assigned</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {complaints.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/6 p-8 text-slate-300">No complaints found</div>
        ) : filteredComplaints.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/6 p-8 text-slate-300">No matching complaints found</div>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {filteredComplaints.map((item) => (
              <div key={item.id} className="overflow-hidden rounded-[28px] border border-white/10 bg-white/6 backdrop-blur">
                <div className="p-6">
                  <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>
                    </div>
                    <div className="rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">
                      {item.status}
                    </div>
                  </div>

                  <div className="grid gap-3 text-sm text-slate-300 md:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                      <p className="text-slate-500">Category</p>
                      <p className="mt-1 font-semibold text-white">{item.category}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                      <p className="text-slate-500">Severity</p>
                      <p className="mt-1 font-semibold text-white">{item.severity}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                      <p className="text-slate-500">Latitude</p>
                      <p className="mt-1 font-semibold text-white">{item.latitude}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                      <p className="text-slate-500">Longitude</p>
                      <p className="mt-1 font-semibold text-white">{item.longitude}</p>
                    </div>
                  </div>

                  <div className="mt-5">
                    <p className="mb-3 font-semibold text-white">Progress</p>
                    <div className="flex flex-wrap gap-2">
                      {steps.map((step) => {
                        const active = steps.indexOf(step) <= steps.indexOf(item.status);
                        const resolved = step === 'Resolved' && item.status === 'Resolved';
                        return (
                          <span
                            key={step}
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              resolved
                                ? 'bg-emerald-500 text-white'
                                : active
                                ? 'bg-blue-500 text-white'
                                : 'bg-white/10 text-slate-400'
                            }`}
                          >
                            {step}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {item.image && (
                  <img src={getImageUrl(item.image)} alt="complaint" className="h-64 w-full object-cover" />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Complaints;
