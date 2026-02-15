import React, { useState, useEffect, useRef, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import * as L from 'leaflet';
import { HUBS, EDGES, DRONES } from '../constants.ts';
import { calculateShortestPath } from '../services/dijkstra.ts';
import { DeliveryStatus, Drone, Node } from '../types.ts';
import { getDeliveryInsights } from '../services/aiService.ts';

const hubIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/819/819814.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const emergencyIcon = L.icon({
  iconUrl: 'https://cdn-icons-png.flaticon.com/512/564/564619.png',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
});

const createDroneIcon = (rotation: number, status: DeliveryStatus) => {
  const isFlying = status === DeliveryStatus.EN_ROUTE || status === DeliveryStatus.READY;
  const rotorClass = isFlying ? "rotor" : "";
  return L.divIcon({
    className: 'drone-marker-container',
    html: `
      <div class="drone-icon-wrapper" style="transform: rotate(${rotation}deg)">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="20" cy="20" r="18" fill="#4F46E5" fill-opacity="0.15" stroke="#4F46E5" stroke-width="1" stroke-dasharray="2 2"/>
          <path d="M20 10L25 18H15L20 10Z" fill="#4F46E5"/>
          <rect x="12" y="18" width="16" height="12" rx="2" fill="#4F46E5"/>
          <circle class="${rotorClass}" cx="12" cy="18" r="3.5" fill="#1E1B4B" stroke="white" stroke-width="1"/>
          <circle class="${rotorClass}" cx="28" cy="18" r="3.5" fill="#1E1B4B" stroke="white" stroke-width="1"/>
          <circle class="${rotorClass}" cx="12" cy="30" r="3.5" fill="#1E1B4B" stroke="white" stroke-width="1"/>
          <circle class="${rotorClass}" cx="28" cy="30" r="3.5" fill="#1E1B4B" stroke="white" stroke-width="1"/>
        </svg>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

const MapEffect: React.FC = () => {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
      const bounds = L.latLngBounds(HUBS.map(h => [h.lat, h.lng]));
      if (bounds.isValid()) map.fitBounds(bounds, { padding: [60, 60], animate: true });
    }, 100);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
};

const RecenterMap: React.FC<{ coords: [number, number] | null }> = ({ coords }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) map.panTo(coords, { animate: true, duration: 0.5 });
  }, [coords, map]);
  return null;
};

interface DeliveryPlannerProps {
  selectedDrone: Drone;
  onDroneChange: (drone: Drone) => void;
}

const DeliveryPlanner: React.FC<DeliveryPlannerProps> = ({ selectedDrone, onDroneChange }) => {
  const [sourceId, setSourceId] = useState<string>(HUBS[0].id);
  const [targetId, setTargetId] = useState<string>(HUBS[1].id);
  const [route, setRoute] = useState<{ path: string[]; distance: number } | null>(null);
  const [status, setStatus] = useState<DeliveryStatus>(DeliveryStatus.IDLE);
  const [progress, setProgress] = useState(0);
  const [dronePos, setDronePos] = useState<[number, number] | null>(null);
  const [droneRotation, setDroneRotation] = useState(0);
  const [insights, setInsights] = useState<string>("Analyzing Bangalore airspace...");
  
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [swappingDrone, setSwappingDrone] = useState(false);
  const [nearestSafeHub, setNearestSafeHub] = useState<string | null>(null);

  const currentOrderIdRef = useRef<string>(""); 
  const simulationRef = useRef<number | null>(null);

  // 1. Standard Route Calculation
  useEffect(() => {
    if (status === DeliveryStatus.IDLE && !emergencyActive) {
      const res = calculateShortestPath(HUBS, EDGES, sourceId, targetId);
      setRoute(res);
      if (res) getDeliveryInsights(res.distance, 1.5, selectedDrone.name).then(setInsights);
    }
  }, [sourceId, targetId, selectedDrone, status, emergencyActive]);

  const isRangeExceeded = route ? route.distance > selectedDrone.rangeKm : false;

  const calculateBearing = (start: Node, end: Node) => {
    const lat1 = start.lat * Math.PI / 180;
    const lat2 = end.lat * Math.PI / 180;
    const dLon = (end.lng - start.lng) * Math.PI / 180;
    const y = Math.sin(dLon) * Math.cos(lat2);
    const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  };

  const getDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    return Math.sqrt(Math.pow(lat2 - lat1, 2) + Math.pow(lng2 - lng1, 2));
  };

  const triggerEmergency = () => {
    if (!dronePos || status !== DeliveryStatus.EN_ROUTE) return;
    if (simulationRef.current) cancelAnimationFrame(simulationRef.current);
    
    setEmergencyActive(true);
    setInsights("⚠️ EMERGENCY ALERT: Hazard detected! Rerouting to nearest safe hub...");

    let closestHub = HUBS[0];
    let minDist = 9999;
    
    HUBS.forEach(hub => {
      const d = getDistance(dronePos[0], dronePos[1], hub.lat, hub.lng);
      if (d < minDist && hub.id !== targetId) { 
        minDist = d;
        closestHub = hub;
      }
    });

    setNearestSafeHub(closestHub.id);
    animateToHub(closestHub);
  };

  const animateToHub = (hub: any) => {
    const startPos = { lat: dronePos![0], lng: dronePos![1] };
    const endPos = { lat: hub.lat, lng: hub.lng };
    
    let step = 0;
    const totalSteps = 200; 

    const animateDiversion = () => {
      step++;
      const progress = step / totalSteps;
      const lat = startPos.lat + (endPos.lat - startPos.lat) * progress;
      const lng = startPos.lng + (endPos.lng - startPos.lng) * progress;
      
      setDronePos([lat, lng]);
      setDroneRotation(calculateBearing({ lat: startPos.lat, lng: startPos.lng } as Node, { lat: endPos.lat, lng: endPos.lng } as Node));

      if (progress < 1) {
        simulationRef.current = requestAnimationFrame(animateDiversion);
      } else {
        handleSafeLanding(hub);
      }
    };
    simulationRef.current = requestAnimationFrame(animateDiversion);
  };

  const handleSafeLanding = (hub: any) => {
    setSwappingDrone(true);
    setInsights(`🛑 Landed at ${hub.name}. Swapping drone for extended range...`);
    
    // Simulate ground time
    setTimeout(() => {
      // 1. Swap Drone Model
      const heavyDrone = DRONES.find(d => d.name.includes("Horizon")) || DRONES[1];
      onDroneChange(heavyDrone);
      setSwappingDrone(false);
      
      setInsights(`✅ RESUMING: Switched to ${heavyDrone.name}. Calculating path: ${hub.name} -> Destination`);
      
      // 2. CRITICAL: Manually calculate the NEW route immediately
      // This prevents the "old route" bug by creating the new route right now.
      const newRoute = calculateShortestPath(HUBS, EDGES, hub.id, targetId);
      
      if (newRoute) {
        // Update the visual state
        setRoute(newRoute);
        setSourceId(hub.id);
        
        // Reset flags
        setEmergencyActive(false);
        setStatus(DeliveryStatus.IDLE);
        
        // 3. FORCE START with the New Route
        // We pass the newRoute object directly so startSimulation uses it immediately
        // instead of waiting for React state to update.
        startSimulation(newRoute);
      }
      
    }, 3000);
  };

  const saveOrderToDB = async (generatedId: string) => {
    const userJson = localStorage.getItem('skydash_user');
    if (!userJson) return; 
    const user = JSON.parse(userJson);
    if (!route) return;
    const sourceName = HUBS.find(h => h.id === sourceId)?.name || "Unknown";
    const targetName = HUBS.find(h => h.id === targetId)?.name || "Unknown";
    const cost = (route.distance * selectedDrone.pricePerKm).toFixed(2);

    const newOrder = {
      email: user.email,
      orderDetails: {
        orderId: generatedId,
        items: [`Drone Delivery`, `${sourceName} -> ${targetName}`, `${selectedDrone.name}`],
        total: parseFloat(cost),
        date: new Date(),
        status: "In Transit"
      }
    };
    try {
      await fetch('http://localhost:5000/add-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOrder)
      });
    } catch (err) { console.error(err); }
  };

  const updateOrderInDB = async (newStatus: string) => {
    const userJson = localStorage.getItem('skydash_user');
    if (!userJson || !currentOrderIdRef.current) return;
    const user = JSON.parse(userJson);
    try {
      await fetch('http://localhost:5000/update-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: user.email,
          orderId: currentOrderIdRef.current,
          status: newStatus
        })
      });
    } catch (err) { console.error(err); }
  };

  // 🚨 UPDATED START FUNCTION
  const startSimulation = (forcedRoute: any = null) => {
    const activeRoute = forcedRoute || route; // Use forced route if available
    
    if (!activeRoute) return;
    
    // Only save NEW order if this is a fresh launch
    if (!swappingDrone && !emergencyActive && !forcedRoute) {
      const newOrderId = `ORD-${Math.floor(Math.random() * 90000) + 10000}`;
      currentOrderIdRef.current = newOrderId;
      saveOrderToDB(newOrderId);
    }
    
    // 🔥 FORCE SET POSITION TO START OF NEW ROUTE
    // This prevents the drone from jumping back to the old Origin
    const startNodeId = activeRoute.path[0];
    const startNode = HUBS.find(h => h.id === startNodeId)!;
    setDronePos([startNode.lat, startNode.lng]);

    setStatus(DeliveryStatus.READY);
    setProgress(0);
    
    setTimeout(() => {
      setStatus(DeliveryStatus.EN_ROUTE);
      let step = 0;
      const totalSteps = 600;
      
      const animate = () => {
        step++;
        const currentProgress = step / totalSteps;
        setProgress(Math.floor(currentProgress * 100));

        // Use activeRoute inside the loop!
        const pathNodes = activeRoute.path.map((id: string) => HUBS.find(h => h.id === id)!);
        const segmentCount = pathNodes.length - 1;
        const totalProgressValue = currentProgress * segmentCount;
        const segmentIndex = Math.floor(totalProgressValue);
        const segmentProgress = totalProgressValue - segmentIndex;

        if (segmentIndex < segmentCount) {
          const start = pathNodes[segmentIndex];
          const end = pathNodes[segmentIndex + 1];
          const bearing = calculateBearing(start, end);
          setDroneRotation(bearing);

          const lat = start.lat + (end.lat - start.lat) * segmentProgress;
          const lng = start.lng + (end.lng - start.lng) * segmentProgress;
          setDronePos([lat, lng]);
          simulationRef.current = requestAnimationFrame(animate);
        } else {
          const end = pathNodes[segmentCount];
          setDronePos([end.lat, end.lng]);
          setStatus(DeliveryStatus.DELIVERED);
          setProgress(100);
          updateOrderInDB("Delivered");
          
          setEmergencyActive(false);
          setNearestSafeHub(null);
          
          if (simulationRef.current) cancelAnimationFrame(simulationRef.current);
        }
      };
      simulationRef.current = requestAnimationFrame(animate);
    }, 800);
  };

  const resetSimulation = () => {
    if (status === DeliveryStatus.EN_ROUTE || status === DeliveryStatus.READY) {
       updateOrderInDB("Cancelled");
    }
    if (simulationRef.current) cancelAnimationFrame(simulationRef.current);
    setStatus(DeliveryStatus.IDLE);
    setProgress(0);
    setDronePos(null);
    setDroneRotation(0);
    currentOrderIdRef.current = "";
    setEmergencyActive(false);
    setSwappingDrone(false);
    setNearestSafeHub(null);
  };

  const pathCoordinates = useMemo(() => route?.path.map(id => {
    const node = HUBS.find(h => h.id === id);
    return [node?.lat || 0, node?.lng || 0] as [number, number];
  }) || [], [route]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
      {/* Control Panel */}
      <div className="lg:w-1/3 flex flex-col gap-6">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-xl shadow-slate-200/50">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            Drone Planner
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">Origin Station</label>
              <select 
                disabled={status !== DeliveryStatus.IDLE}
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none text-slate-700 font-medium"
              >
                {HUBS.map(hub => <option key={hub.id} value={hub.id}>{hub.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">Destination Station</label>
              <select 
                disabled={status !== DeliveryStatus.IDLE}
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none text-slate-700 font-medium"
              >
                {HUBS.map(hub => <option key={hub.id} value={hub.id} disabled={hub.id === sourceId}>{hub.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-2 tracking-widest">Select Aircraft</label>
              <select 
                disabled={status !== DeliveryStatus.IDLE && !swappingDrone}
                value={selectedDrone.id}
                onChange={(e) => {
                  const drone = DRONES.find(d => d.id === e.target.value);
                  if (drone) onDroneChange(drone);
                }}
                className={`w-full p-4 bg-slate-50 border rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none text-slate-700 font-medium ${isRangeExceeded ? 'border-rose-300 ring-rose-100 ring-2' : 'border-slate-200'} ${swappingDrone ? 'animate-pulse border-indigo-400 bg-indigo-50' : ''}`}
              >
                {DRONES.map(drone => (
                  <option key={drone.id} value={drone.id}>
                    {drone.name} ({drone.rangeKm}km max)
                  </option>
                ))}
              </select>
              {isRangeExceeded && !emergencyActive && (
                <p className="mt-2 text-xs font-bold text-rose-600 flex items-center gap-1 animate-pulse">
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  Max Range Exceeded
                </p>
              )}
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-slate-100">
            {status === DeliveryStatus.DELIVERED ? (
              <div className="space-y-6 text-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 scale-110 shadow-lg shadow-emerald-100">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">Delivery Confirmed</h3>
                  <p className="text-sm text-slate-500">Successfully reached terminal {HUBS.find(h => h.id === targetId)?.name}.</p>
                </div>
                <button 
                  onClick={resetSimulation}
                  className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg active:scale-[0.98]"
                >
                  New Logistics Task
                </button>
              </div>
            ) : status === DeliveryStatus.IDLE ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 mb-2">
                   <div className={`p-4 rounded-2xl border transition-colors ${isRangeExceeded ? 'bg-rose-50 border-rose-100' : 'bg-slate-50 border-slate-100'}`}>
                     <p className={`text-[10px] font-bold uppercase tracking-widest mb-1 ${isRangeExceeded ? 'text-rose-400' : 'text-slate-400'}`}>Distance</p>
                     <p className={`text-base font-black ${isRangeExceeded ? 'text-rose-600' : 'text-slate-900'}`}>{route?.distance.toFixed(2)} km</p>
                   </div>
                   <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                     <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Fee</p>
                     <p className="text-base font-black text-indigo-600">
                       ₹{(route ? (route.distance * selectedDrone.pricePerKm) : 0).toFixed(2)}
                     </p>
                   </div>
                </div>
                <button 
                  disabled={isRangeExceeded}
                  onClick={() => startSimulation()}
                  className={`w-full py-4 rounded-2xl font-bold transition-all shadow-lg active:scale-[0.98] ${
                    isRangeExceeded 
                      ? 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none' 
                      : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200'
                  }`}
                >
                  {isRangeExceeded ? 'Range Incompatible' : 'Launch Aircraft'}
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="flex justify-between text-xs font-bold uppercase text-indigo-600 tracking-wider">
                  <span>{swappingDrone ? 'System Update' : emergencyActive ? 'Emergency Protocol' : 'In Transit'}</span>
                  <span>{swappingDrone ? 'Drone Swap' : status === DeliveryStatus.READY ? 'Checking Systems' : `${progress}%`}</span>
                </div>
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-300 rounded-full shadow-[0_0_12px_rgba(79,70,229,0.3)] ${emergencyActive ? 'bg-amber-500' : 'bg-indigo-600'}`}
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>

                {!emergencyActive && !swappingDrone && (
                  <button 
                    onClick={triggerEmergency}
                    className="w-full py-4 bg-amber-50 text-amber-700 rounded-2xl font-bold hover:bg-amber-100 transition-colors flex items-center justify-center gap-2 border border-amber-200 animate-in fade-in slide-in-from-bottom-4"
                  >
                    ⚠️ Simulate Weather Emergency
                  </button>
                )}

                <button 
                  onClick={resetSimulation}
                  className="w-full py-3 bg-slate-50 text-slate-500 rounded-2xl font-bold text-xs hover:bg-rose-50 hover:text-rose-600 transition-all border border-transparent hover:border-rose-100"
                >
                  Terminate Mission
                </button>
              </div>
            )}
          </div>
        </div>

        <div className={`p-6 rounded-3xl shadow-xl transition-all duration-700 flex-grow min-h-[140px] relative overflow-hidden ${status === DeliveryStatus.DELIVERED ? 'bg-emerald-600 text-white' : emergencyActive ? 'bg-amber-500 text-white' : 'bg-slate-900 text-indigo-100'}`}>
           <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="currentColor"><path d="M21 16.5c0 .38-.21.71-.53.88l-7.97 4.44c-.31.17-.69.17-1 0L3.53 17.38a1.003 1.003 0 01-.53-.88V7.5c0-.38.21-.71.53-.88l7.97-4.44c.31-.17.69-.17 1 0l7.97 4.44c.32.17.53.5.53.88v9z" /></svg>
           </div>
           <h3 className={`text-[10px] font-bold uppercase mb-4 tracking-widest flex items-center gap-2 ${status === DeliveryStatus.DELIVERED ? 'text-white/60' : 'text-current opacity-80'}`}>
             <span className={`w-2 h-2 rounded-full ${status === DeliveryStatus.EN_ROUTE ? 'bg-white animate-pulse' : 'bg-white/30'}`}></span>
             AI Flight Intelligence
           </h3>
           <p className="text-sm font-medium leading-relaxed italic relative z-10">
             {status === DeliveryStatus.DELIVERED 
              ? "Mission success. Telemetry data archived."
              : `"${insights}"`}
           </p>
        </div>
      </div>

      {/* Map Section */}
      <div className="lg:w-2/3 h-[500px] lg:h-[650px] bg-slate-100 rounded-[2.5rem] overflow-hidden relative shadow-2xl border-4 border-white">
        <MapContainer 
          center={[12.9716, 77.5946]} 
          zoom={12} 
          className="h-full w-full"
          scrollWheelZoom={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; OpenStreetMap'
          />
          <MapEffect />
          
          {HUBS.map(hub => (
            <Marker key={hub.id} position={[hub.lat, hub.lng]} icon={hubIcon}>
              <Popup><div className="font-bold">{hub.name}</div></Popup>
            </Marker>
          ))}

          {nearestSafeHub && (
             <Marker 
               position={[HUBS.find(h=>h.id===nearestSafeHub)!.lat, HUBS.find(h=>h.id===nearestSafeHub)!.lng]} 
               icon={emergencyIcon} 
               zIndexOffset={1000}
             />
          )}

          {pathCoordinates.length > 0 && (
            <Polyline 
              positions={pathCoordinates} 
              color={status === DeliveryStatus.DELIVERED ? "#10b981" : emergencyActive ? "#f59e0b" : "#4f46e5"} 
              weight={6} 
              opacity={0.6} 
              dashArray={emergencyActive ? "10, 10" : ""}
            />
          )}

          {dronePos && (
            <Marker position={dronePos} icon={createDroneIcon(droneRotation, status)} zIndexOffset={1000} />
          )}

          <RecenterMap coords={status === DeliveryStatus.EN_ROUTE ? dronePos : null} />
        </MapContainer>
        
        <div className="absolute bottom-6 left-6 z-[1000] pointer-events-none">
          <div className="bg-white/80 backdrop-blur-xl p-5 rounded-3xl shadow-2xl border border-white/50 flex flex-col gap-1">
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Airspace</p>
             <p className="text-base font-bold text-slate-900">Bangalore, IN</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryPlanner;