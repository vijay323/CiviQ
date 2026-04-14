import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL, getImageUrl } from '../utils/api';

function AdminDashboard() {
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

  const updateStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('token');

      await axios.put(
        `${API_BASE_URL}/complaints/${id}/status`,
        { status },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      fetchComplaints();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || 'Failed to update status');
    }
  };

  const filteredComplaints = complaints.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === '' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="px-4 py-8 lg:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <h2 className="text-3xl font-black text-white md:text-4xl">Admin Dashboard</h2>
          <p className="mt-2 text-slate-400">Monitor and update every reported civic issue from one control panel.</p>

          <div className="mt-6 grid gap-3 md:grid-cols-[1fr_220px]">
            <input
              type="text"
              placeholder="Search complaints"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white placeholder:text-slate-500"
            />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white"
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
          <div className="rounded-3xl border border-white/10 bg-white/6 p-8 text-slate-300">No complaints available</div>
        ) : filteredComplaints.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/6 p-8 text-slate-300">No matching complaints found</div>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {filteredComplaints.map((item) => (
              <div key={item.id} className="overflow-hidden rounded-[28px] border border-white/10 bg-white/6 backdrop-blur">
                <div className="p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-2xl font-bold text-white">{item.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>
                    </div>
                    <span className="rounded-full border border-rose-400/20 bg-rose-400/10 px-3 py-1 text-xs font-semibold text-rose-200">
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-5 grid gap-3 text-sm md:grid-cols-2">
                    {[
                      ['Category', item.category],
                      ['Severity', item.severity],
                      ['Latitude', item.latitude],
                      ['Longitude', item.longitude],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-2xl border border-white/10 bg-slate-900/50 p-4 text-slate-300">
                        <p className="text-slate-500">{label}</p>
                        <p className="mt-1 font-semibold text-white">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5">
                    <label className="mb-2 block text-sm font-semibold text-white">Update status</label>
                    <select
                      value={item.status}
                      onChange={(e) => updateStatus(item.id, e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white"
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="Verified">Verified</option>
                      <option value="Assigned">Assigned</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>
                </div>

                {item.image && <img src={getImageUrl(item.image)} alt="complaint" className="h-64 w-full object-cover" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;