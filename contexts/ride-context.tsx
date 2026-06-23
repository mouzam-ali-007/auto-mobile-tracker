import { createContext, useContext, useState, type PropsWithChildren } from 'react';

export type RideType = 'Go' | 'XL' | 'Bike';
export type RideStage = 'searching' | 'matched' | 'arriving' | 'onTrip';
export type TripStatus = RideStage | 'completed' | 'cancelled';

export type RideOption = {
  id: RideType;
  label: string;
  description: string;
  eta: string;
  seats: string;
  multiplier: number;
};

export type TripRecord = {
  id: string;
  pickup: string;
  dropoff: string;
  offer: number;
  rideType: RideType;
  status: TripStatus;
  driverName: string;
  carDetails: string;
  etaMinutes: number;
  requestedAt: string;
  completedAt?: string;
};

export type ActiveRide = Omit<TripRecord, 'completedAt' | 'status'> & {
  status: RideStage;
};

type CreateRideInput = {
  pickup: string;
  dropoff: string;
  offer: number;
  rideType: RideType;
};

type RideContextValue = {
  activeRide: ActiveRide | null;
  history: TripRecord[];
  rideOptions: RideOption[];
  requestRide: (input: CreateRideInput) => { ok: boolean; message: string };
  advanceRide: () => void;
  cancelRide: () => void;
};

const rideOptions: RideOption[] = [
  {
    id: 'Go',
    label: 'Go',
    description: 'Everyday rides for city trips',
    eta: '3 min',
    seats: '4 seats',
    multiplier: 1,
  },
  {
    id: 'XL',
    label: 'XL',
    description: 'Extra room for family or luggage',
    eta: '6 min',
    seats: '6 seats',
    multiplier: 1.45,
  },
  {
    id: 'Bike',
    label: 'Bike',
    description: 'Fast solo rides for short routes',
    eta: '2 min',
    seats: '1 seat',
    multiplier: 0.7,
  },
];

const drivers = [
  { name: 'Usman', car: 'Suzuki Alto • LEA-2481', etaMinutes: 4 },
  { name: 'Areeba', car: 'Toyota Yaris • BQJ-3319', etaMinutes: 6 },
  { name: 'Hamza', car: 'Honda City • AXT-9044', etaMinutes: 5 },
];

const statusFlow: RideStage[] = ['searching', 'matched', 'arriving', 'onTrip'];

const seededHistory: TripRecord[] = [
  {
    id: 'past-1',
    pickup: 'Clifton Block 5',
    dropoff: 'Dolmen Mall',
    offer: 620,
    rideType: 'Go',
    status: 'completed',
    driverName: 'Mahnoor',
    carDetails: 'Toyota Corolla • BXE-9090',
    etaMinutes: 0,
    requestedAt: 'Today, 9:10 AM',
    completedAt: 'Today, 9:42 AM',
  },
  {
    id: 'past-2',
    pickup: 'SMCHS',
    dropoff: 'Airport Jinnah Terminal',
    offer: 1280,
    rideType: 'XL',
    status: 'cancelled',
    driverName: 'Daniyal',
    carDetails: 'Kia Sorento • KHI-5562',
    etaMinutes: 0,
    requestedAt: 'Yesterday, 7:20 PM',
    completedAt: 'Yesterday, 7:29 PM',
  },
];

const RideContext = createContext<RideContextValue | undefined>(undefined);

function getStatusIndex(status: RideStage) {
  return statusFlow.indexOf(status);
}

function formatTimestamp() {
  return new Date().toLocaleTimeString([], {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function RideProvider({ children }: PropsWithChildren) {
  const [activeRide, setActiveRide] = useState<ActiveRide | null>(null);
  const [history, setHistory] = useState<TripRecord[]>(seededHistory);

  function requestRide(input: CreateRideInput) {
    if (activeRide) {
      return { ok: false, message: 'Finish or cancel the current ride before booking another.' };
    }

    if (!input.pickup.trim() || !input.dropoff.trim()) {
      return { ok: false, message: 'Add both pickup and dropoff to request a ride.' };
    }

    if (input.offer <= 0) {
      return { ok: false, message: 'Offer fare must be greater than zero.' };
    }

    const assignedDriver = drivers[history.length % drivers.length];

    setActiveRide({
      id: `trip-${Date.now()}`,
      pickup: input.pickup.trim(),
      dropoff: input.dropoff.trim(),
      offer: input.offer,
      rideType: input.rideType,
      status: 'searching',
      driverName: assignedDriver.name,
      carDetails: assignedDriver.car,
      etaMinutes: assignedDriver.etaMinutes,
      requestedAt: `Today, ${formatTimestamp()}`,
    });

    return { ok: true, message: 'Ride request created.' };
  }

  function advanceRide() {
    if (!activeRide) {
      return;
    }

    const currentIndex = getStatusIndex(activeRide.status);

    if (currentIndex === statusFlow.length - 1) {
      const completedRide: TripRecord = {
        ...activeRide,
        status: 'completed',
        etaMinutes: 0,
        completedAt: `Today, ${formatTimestamp()}`,
      };

      setHistory((currentHistory) => [completedRide, ...currentHistory]);
      setActiveRide(null);
      return;
    }

    const nextStatus = statusFlow[currentIndex + 1];
    const nextEta = Math.max(activeRide.etaMinutes - 2, 1);

    setActiveRide({
      ...activeRide,
      status: nextStatus,
      etaMinutes: nextStatus === 'onTrip' ? 12 : nextEta,
    });
  }

  function cancelRide() {
    if (!activeRide) {
      return;
    }

    setHistory((currentHistory) => [
      {
        ...activeRide,
        status: 'cancelled',
        completedAt: `Today, ${formatTimestamp()}`,
      },
      ...currentHistory,
    ]);
    setActiveRide(null);
  }

  return (
    <RideContext.Provider
      value={{
        activeRide,
        history,
        rideOptions,
        requestRide,
        advanceRide,
        cancelRide,
      }}>
      {children}
    </RideContext.Provider>
  );
}

export function useRide() {
  const value = useContext(RideContext);

  if (!value) {
    throw new Error('useRide must be used inside RideProvider.');
  }

  return value;
}
