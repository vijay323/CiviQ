import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_BASE_URL, getImageUrl } from '../utils/api';

const steps = ['Submitted', 'Verified', 'Assigned', 'Resolved'];

function MyComplaints() {
  const [complaints, setComplaints] = useState([]);
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  useEffect(() => {
    fetchMyComplaints();
  }, []);

  const fetchMyComplaints = async () => {
    if (!user?.id) return;

    try {
      const res = await axios.get(`${API_BASE_URL}/my-complaints/${user.id}`);
      setComplaints(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-[calc(100vh-96px)] items-center justify-center px-4">
        <div className="w-full max-w-lg rounded-[32px] border border-white/10 bg-white/6 p-8 text-center backdrop-blur">
          <h2 className="text-3xl font-black text-white">Not Logged In</h2>
          <p className="mt-3 text-slate-400">Please login to view your complaints.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-8 lg:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <h2 className="text-3xl font-black text-white md:text-4xl">My Complaints</h2>
          <p className="mt-2 text-slate-400">Track every issue you have reported and follow its progress.</p>
        </div>

        {complaints.length === 0 ? (
          <div className="rounded-3xl border border-white/10 bg-white/6 p-8 text-slate-300">No complaints found for your account</div>
        ) : (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {complaints.map((item) => (
              <div key={item.id} className="overflow-hidden rounded-[28px] border border-white/10 bg-white/6 backdrop-blur">
                <div className="p-6">
                  <h3 className="text-2xl font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-300">{item.description}</p>

                  <div className="mt-5 grid gap-3 text-sm md:grid-cols-3">
                    <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                      <p className="text-slate-500">Category</p>
                      <p className="mt-1 font-semibold text-white">{item.category}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                      <p className="text-slate-500">Severity</p>
                      <p className="mt-1 font-semibold text-white">{item.severity}</p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-slate-900/50 p-4">
                      <p className="text-slate-500">Status</p>
                      <p className="mt-1 font-semibold text-white">{item.status}</p>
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

                {item.image && <img src={getImageUrl(item.image)} alt="complaint" className="h-64 w-full object-cover" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyComplaints;
