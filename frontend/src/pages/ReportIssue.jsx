import { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../utils/api';

function ReportIssue() {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    latitude: '',
    longitude: '',
    image: null,
  });

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setFormData((prev) => ({
          ...prev,
          latitude: position.coords.latitude.toString(),
          longitude: position.coords.longitude.toString(),
        }));
      },
      () => {
        alert('Unable to fetch location. Please allow location access.');
      }
    );
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === 'image') {
      setFormData({ ...formData, image: files?.[0] || null });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.latitude || !formData.longitude) {
      alert('Please get current location first');
      return;
    }

    const user = JSON.parse(localStorage.getItem('user') || 'null');
    const data = new FormData();

    Object.keys(formData).forEach((key) => {
      if (formData[key] !== null && formData[key] !== '') {
        data.append(key, formData[key]);
      }
    });

    if (user?.id) {
      data.append('user_id', user.id);
    }

    try {
      const res = await axios.post(`${API_BASE_URL}/report`, data);
      alert(res.data.message || 'Complaint submitted successfully');
      setFormData({ title: '', description: '', latitude: '', longitude: '', image: null });
      e.target.reset();
    } catch (err) {
      if (err.response) {
        alert(err.response.data.message || 'Server error');
      } else if (err.request) {
        alert('No response from backend. Check if Flask server is running.');
      } else {
        alert(`Request error: ${err.message}`);
      }
    }
  };

  return (
    <div className="px-4 py-8 lg:px-6">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[32px] border border-white/10 bg-white/6 p-8 backdrop-blur">
          <div className="inline-flex rounded-full border border-blue-400/20 bg-blue-400/10 px-4 py-2 text-sm text-blue-200">
            Smart complaint submission
          </div>
          <h2 className="mt-5 text-4xl font-black text-white">Report an Issue</h2>
          <p className="mt-4 leading-7 text-slate-300">
            Submit pothole, garbage, streetlight and drainage complaints with photo evidence and live location.
            Category and severity are detected automatically from your report text.
          </p>

          <div className="mt-6 space-y-4">
            {[
              'Live location autofill for accurate complaint mapping',
              'Image upload for visual verification',
              'Automatic issue category and severity detection',
              'Citizen complaint tracking through status stages',
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-3 text-slate-300">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 shadow-2xl backdrop-blur md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-2xl font-bold text-white">Complaint Details</h3>
              <p className="mt-1 text-sm text-slate-400">Category and severity will be detected automatically.</p>
            </div>
            <button
              onClick={getLocation}
              type="button"
              className="rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:opacity-90"
            >
              Get Current Location
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              name="title"
              placeholder="Complaint title"
              value={formData.title}
              onChange={handleChange}
              className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white placeholder:text-slate-500"
              required
            />

            <textarea
              name="description"
              placeholder="Describe the issue clearly"
              value={formData.description}
              onChange={handleChange}
              rows="5"
              className="w-full rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-white placeholder:text-slate-500"
              required
            />

            <div className="grid gap-4 md:grid-cols-2">
              <input
                value={formData.latitude}
                readOnly
                placeholder="Latitude"
                className="w-full rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-3 text-slate-300 placeholder:text-slate-500"
              />
              <input
                value={formData.longitude}
                readOnly
                placeholder="Longitude"
                className="w-full rounded-2xl border border-white/10 bg-slate-900/50 px-4 py-3 text-slate-300 placeholder:text-slate-500"
              />
            </div>

            <div className="rounded-2xl border border-dashed border-white/15 bg-slate-900/35 p-4">
              <label className="mb-2 block text-sm font-medium text-slate-300">Upload image</label>
              <input type="file" name="image" onChange={handleChange} className="w-full text-sm text-slate-400" />
            </div>

            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 py-3 font-bold text-slate-950 transition hover:opacity-90"
            >
              Submit Complaint
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ReportIssue;
