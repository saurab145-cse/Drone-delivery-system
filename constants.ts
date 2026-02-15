
import { Drone, Node, Edge } from './types.ts';

import swiftDroneImg from './assets/swift.png';
import heavyDroneImg from './assets/heavy.png';
import longRangeDroneImg from './assets/long_range.png';

export const DRONES: Drone[] = [
  {
    id: 'd1',
    name: 'AeroSwift V2',
    category: 'Swift',
    rangeKm: 20,
    maxDistance: 25,
    loadCapacityKg: 2,
    pricePerKm: 51.5,
    // Sleek, agile quadcopter for small parcel rapid delivery
    image: swiftDroneImg
  },
  {
    id: 'd2',
    name: 'Atlas Lifter',
    category: 'Heavy',
    rangeKm: 15,
    maxDistance: 20,
    loadCapacityKg: 10,
    pricePerKm: 53.0,
    // Large-frame industrial drone designed for heavy lifting and payload stabilization
    image: heavyDroneImg
  },
  {
    id: 'd3',
    name: 'Horizon X',
    category: 'Long Range',
    rangeKm: 50,
    maxDistance: 60,
    loadCapacityKg: 5,
    pricePerKm: 52.2,
    // Aerodynamic high-efficiency drone designed for cross-city logistics with minimal drag
    image: longRangeDroneImg
  }
];

// Bangalore Distribution Hubs
export const HUBS: Node[] = [
  { id: 'h1', name: 'MG Road Central Hub', lat: 12.9738, lng: 77.6119 },
  { id: 'h2', name: 'Indiranagar Terminal', lat: 12.9719, lng: 77.6412 },
  { id: 'h3', name: 'Koramangala South Hub', lat: 12.9352, lng: 77.6245 },
  { id: 'h4', name: 'Jayanagar Hub', lat: 12.9250, lng: 77.5938 },
  { id: 'h5', name: 'Malleshwaram Hub', lat: 12.9988, lng: 77.5711 },
  { id: 'h6', name: 'Hebbal Skyport', lat: 13.0354, lng: 77.5988 },
  { id: 'h7', name: 'Whitefield Express', lat: 12.9698, lng: 77.7500 },
  { id: 'h8', name: 'Majestic Central', lat: 12.9767, lng: 77.5712 },
  { id: 'h9', name: 'Kengeri Terminal', lat: 12.9176, lng: 77.4837 },
  { id: 'h10', name: 'Nagarbhavi Hub', lat: 12.9714, lng: 77.5027 },
  { id: 'h11', name: 'Peenya Industrial Hub', lat: 13.0285, lng: 77.5197 },
  { id: 'h12', name: 'KIAL Airport Hub', lat: 13.1986, lng: 77.7066 },
];

export const EDGES: Edge[] = [
  // Existing Central Connections
  { source: 'h1', target: 'h5', distance: 5.2 },
  { source: 'h1', target: 'h2', distance: 3.4 },
  { source: 'h1', target: 'h3', distance: 4.8 },
  { source: 'h2', target: 'h7', distance: 12.1 },
  { source: 'h3', target: 'h4', distance: 3.6 },
  { source: 'h5', target: 'h6', distance: 5.1 },
  { source: 'h2', target: 'h3', distance: 4.5 },
  { source: 'h4', target: 'h1', distance: 5.8 },
  { source: 'h6', target: 'h1', distance: 7.2 },
  
  // New Connections for Majestic & West
  { source: 'h8', target: 'h5', distance: 3.5 }, // Majestic to Malleshwaram
  { source: 'h8', target: 'h1', distance: 4.2 }, // Majestic to MG Road
  { source: 'h8', target: 'h10', distance: 7.5 }, // Majestic to Nagarbhavi
  { source: 'h10', target: 'h9', distance: 6.2 }, // Nagarbhavi to Kengeri
  { source: 'h9', target: 'h4', distance: 12.0 }, // Kengeri to Jayanagar
  
  // New Connections for North & Industrial
  { source: 'h11', target: 'h5', distance: 6.8 }, // Peenya to Malleshwaram
  { source: 'h11', target: 'h10', distance: 8.1 }, // Peenya to Nagarbhavi
  { source: 'h11', target: 'h6', distance: 9.2 }, // Peenya to Hebbal
  
  // New Connections for Airport
  { source: 'h12', target: 'h6', distance: 22.5 }, // Airport to Hebbal
  { source: 'h12', target: 'h7', distance: 28.1 }, // Airport to Whitefield
];
