
export enum DeliveryStatus {
  READY = 'Ready',
  EN_ROUTE = 'En Route',
  DELIVERED = 'Delivered',
  IDLE = 'Idle'
}

export interface Drone {
  id: string;
  name: string;
  rangeKm: number;
  maxDistance: number;
  loadCapacityKg: number;
  pricePerKm: number;
  image: string;
  category: 'Swift' | 'Heavy' | 'Long Range';
}

export interface Node {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface Edge {
  source: string;
  target: string;
  distance: number;
}

export interface DeliveryHistory {
  id: string;
  date: string;
  from: string;
  to: string;
  drone: string;
  cost: number;
  status: DeliveryStatus;
}

export interface UserProfile {
  name: string;
  email: string;
  avatar: string;
  joined: string;
  deliveries: DeliveryHistory[];
}
