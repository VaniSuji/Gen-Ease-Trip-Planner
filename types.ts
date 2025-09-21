
export type Theme = 'light' | 'dark';

export enum TransportMode {
  Flight = 'Flight',
  Train = 'Train',
  Car = 'Car',
  Bus = 'Bus',
}

export enum TravelClass {
  Economy = 'Economy',
  Business = 'Business',
  First = 'First',
}

export enum Interest {
  Culture = 'Cultural Heritage',
  Nightlife = 'Nightlife',
  Adventure = 'Adventure',
  Relaxation = 'Relaxation',
  Foodie = 'Foodie',
  Shopping = 'Shopping',
}

export interface TripParams {
  from: string;
  to: string;
  departureDate: string;
  returnDate: string;
  transportMode: TransportMode;
  travelers: number;
  travelClass: TravelClass;
  budget: number;
  interests: string[];
}

export interface Activity {
  time: string;
  description: string;
  estimatedCost: number;
}

export interface DayPlan {
  day: number;
  date: string;
  title: string;
  activities: Activity[];
}

export interface Itinerary {
  tripTitle: string;
  destinationSafetyRating: number;
  destinationSafetyNote: string;
  totalEstimatedCost: number;
  days: DayPlan[];
}