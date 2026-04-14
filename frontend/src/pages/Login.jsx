import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../utils/api';

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_BASE_URL}/login`, formData);

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));

      alert(res.data.message || 'Login successful');

      if (res.data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Login failed');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-[36px] border border-white/10 bg-white/6 backdrop-blur lg:grid-cols-2">
        <div className="hidden bg-gradient-to-br from-blue-600/25 via-cyan-500/20 to-emerald-500/20 p-10 lg:block">
          <div className="max-w-sm">
            <p className="inline-flex rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-cyan-100">Citizen access portal</p>
            <h2 className="mt-6 text-5xl font-black leading-tight text-white">Welcome back to CivicEye</h2>
            <p className="mt-5 text-base leading-7 text-slate-200">
              Login to report new civic issues, track complaint progress and manage your city observations from one place.
            </p>
          </div>
        </div>

        <div className="p-6 md:p-10">
          <h2 className="text-3xl font-black text-white">Login</h2>
          <p className="mt-2 text-slate-400">Enter your account details to continue.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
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
            <button type="submit" className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-400 py-3 font-bold text-slate-950">
              Login
            </button>
          </form>

          <p className="mt-5 text-sm text-slate-400">
            Do not have an account? <Link to="/register" className="font-semibold text-cyan-300">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;