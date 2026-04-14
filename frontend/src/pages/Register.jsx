import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../utils/api';

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE_URL}/register`, formData);
      alert(res.data.message || 'Registered successfully');
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[36px] border border-white/10 bg-white/6 backdrop-blur lg:grid-cols-2">
        <div className="hidden bg-gradient-to-br from-fuchsia-600/25 via-blue-600/20 to-cyan-500/20 p-10 lg:block">
          <div className="max-w-sm">
            <p className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-cyan-100">New citizen account</p>
            <h2 className="mt-6 text-5xl font-black leading-tight text-white">Create your CivicEye profile</h2>
            <p className="mt-5 text-base leading-7 text-slate-200">
              Join the platform to report local problems, upload evidence and keep track of resolution updates.
            </p>
          </div>
        </div>

        <div className="p-6 md:p-10">
          <h2 className="text-3xl font-black text-white">Register</h2>
          <p className="mt-2 text-slate-400">Create your account to start reporting issues.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <input
              type="text"
              name="name"
              placeholder="Full name"
              value={formData.name}
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white placeholder:text-slate-500"
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white placeholder:text-slate-500"
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white placeholder:text-slate-500"
              required
            />
            <button type="submit" className="w-full rounded-2xl bg-gradient-to-r from-blue-500 to-cyan-400 py-3 font-bold text-slate-950">
              Register
            </button>
          </form>

          <p className="mt-5 text-sm text-slate-400">
            Already have an account? <Link to="/login" className="font-semibold text-cyan-300">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
