
import React from 'react';
import { DRONES } from '../constants.ts';
import { Drone } from '../types.ts';

interface FleetProps {
  onSelectDrone: (drone: Drone) => void;
  selectedId?: string;
}

const DroneFleet: React.FC<FleetProps> = ({ onSelectDrone, selectedId }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 mb-2">Our Specialized Fleet</h2>
          <p className="text-slate-500">Choose the perfect drone for your delivery payload and distance needs.</p>
        </div>
        <div className="flex gap-2">
          {['Swift', 'Heavy', 'Long Range'].map(cat => (
            <span key={cat} className="px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-600">
              {cat}
            </span>
          ))}
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {DRONES.map(drone => (
          <div 
            key={drone.id}
            className={`group bg-white rounded-3xl overflow-hidden border-2 transition-all cursor-pointer ${
              selectedId === drone.id ? 'border-indigo-600 shadow-xl scale-[1.02]' : 'border-slate-100 hover:border-indigo-200'
            }`}
            onClick={() => onSelectDrone(drone)}
          >
            <div className="relative h-48 overflow-hidden">
              <img src={drone.image} alt={drone.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute top-4 left-4">
                <span className="bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-indigo-600 shadow-sm">
                  {drone.category}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold">{drone.name}</h3>
                <div className="text-right">
                  <span className="text-2xl font-black text-indigo-600">₹{drone.pricePerKm}</span>
                  <p className="text-[10px] text-slate-400 font-bold uppercase">per km</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Safe Range</p>
                  <p className="text-sm font-bold text-slate-700">{drone.rangeKm} km</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Payload</p>
                  <p className="text-sm font-bold text-slate-700">{drone.loadCapacityKg} kg</p>
                </div>
              </div>

              <button 
                className={`w-full py-3 rounded-xl font-bold transition-all ${
                  selectedId === drone.id 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-slate-100 text-slate-900 group-hover:bg-indigo-50 group-hover:text-indigo-600'
                }`}
              >
                {selectedId === drone.id ? 'Selected' : 'Select Drone'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-16 bg-white rounded-3xl p-8 border border-slate-100 overflow-x-auto">
        <h3 className="text-xl font-bold mb-6">Technical Comparison</h3>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100">
              <th className="pb-4 font-bold text-slate-500 uppercase text-xs">Drone Model</th>
              <th className="pb-4 font-bold text-slate-500 uppercase text-xs">Operational Range</th>
              <th className="pb-4 font-bold text-slate-500 uppercase text-xs">Max Ferry Distance</th>
              <th className="pb-4 font-bold text-slate-500 uppercase text-xs">Payload Limit</th>
              <th className="pb-4 font-bold text-slate-500 uppercase text-xs">Efficiency</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {DRONES.map(d => (
              <tr key={d.id} className="border-b border-slate-50 last:border-0">
                <td className="py-4 font-bold">{d.name}</td>
                <td className="py-4 text-slate-900 font-medium">{d.rangeKm} km</td>
                <td className="py-4 text-slate-500 italic">{d.maxDistance} km</td>
                <td className="py-4 text-slate-600">{d.loadCapacityKg} kg</td>
                <td className="py-4">
                  <div className="flex items-center gap-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className={`w-2 h-2 rounded-full ${i <= 4 ? 'bg-indigo-600' : 'bg-slate-200'}`} />
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-[10px] text-slate-400 italic font-medium">
          * Operational Range accounts for full payload and 15% battery safety buffer. Max Ferry Distance is measured without payload.
        </p>
      </div>
    </div>
  );
};

export default DroneFleet;
