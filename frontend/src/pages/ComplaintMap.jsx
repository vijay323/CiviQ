import { useEffect, useState } from 'react';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { API_BASE_URL } from '../utils/api';

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function ComplaintMap() {
  const [complaints, setComplaints] = useState([]);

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

  const defaultCenter = [23.2599, 77.4126];

  return (
    <div className="px-4 py-8 lg:px-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 backdrop-blur">
          <h2 className="text-3xl font-black text-white md:text-4xl">Complaint Map</h2>
          <p className="mt-2 text-slate-400">Visualize reported civic issues geographically and inspect their current status.</p>
        </div>

        <div className="overflow-hidden rounded-[32px] border border-white/10 bg-white/6 p-4 backdrop-blur">
          <MapContainer center={defaultCenter} zoom={5} style={{ height: '620px', width: '100%' }} className="rounded-[24px]">
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {complaints.map((item) => {
              const lat = parseFloat(item.latitude);
              const lng = parseFloat(item.longitude);
              if (Number.isNaN(lat) || Number.isNaN(lng)) return null;

              return (
                <Marker key={item.id} position={[lat, lng]}>
                  <Popup>
                    <div style={{ minWidth: '220px' }}>
                      <h3 style={{ fontWeight: 700, marginBottom: 8 }}>{item.title}</h3>
                      <p style={{ marginBottom: 8 }}>{item.description}</p>
                      <p><strong>Category:</strong> {item.category}</p>
                      <p><strong>Severity:</strong> {item.severity}</p>
                      <p><strong>Status:</strong> {item.status}</p>
                    </div>
                  </Popup>
                </Marker>
              );
            })}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}

export default ComplaintMap;
