import { useState, useEffect, useCallback } from 'react';

export interface DeviceLocationState {
  coords: { lat: number; lng: number };
  accuracy: number | null; // in meters
  status: 'locating' | 'locked' | 'denied' | 'simulated' | 'error';
  errorMessage: string | null;
  isWatching: boolean;
  timestamp: number | null;
  refreshLocation: () => void;
  setUserCoordsManual: (newCoords: { lat: number; lng: number }) => void;
}

// Default fallback coordinate (Pusat Titik Terpusat Radar Google Maps, Jakarta Selatan)
export const DEFAULT_FALLBACK_COORDS = {
  lat: -6.229728,
  lng: 106.829518,
};

export function getOffsetCoords(
  center: { lat: number; lng: number },
  distanceKm: number,
  bearingDeg: number
): { lat: number; lng: number } {
  const r = distanceKm / 6371; // Earth radius in km
  const bearingRad = (bearingDeg * Math.PI) / 180;
  const lat1Rad = (center.lat * Math.PI) / 180;
  const lng1Rad = (center.lng * Math.PI) / 180;

  const lat2Rad = Math.asin(
    Math.sin(lat1Rad) * Math.cos(r) +
      Math.cos(lat1Rad) * Math.sin(r) * Math.cos(bearingRad)
  );
  const lng2Rad =
    lng1Rad +
    Math.atan2(
      Math.sin(bearingRad) * Math.sin(r) * Math.cos(lat1Rad),
      Math.cos(r) - Math.sin(lat1Rad) * Math.sin(lat2Rad)
    );

  return {
    lat: (lat2Rad * 180) / Math.PI,
    lng: (lng2Rad * 180) / Math.PI,
  };
}

export function computeDistanceKm(
  coord1: { lat: number; lng: number },
  coord2: { lat: number; lng: number }
): number {
  const R = 6371;
  const dLat = ((coord2.lat - coord1.lat) * Math.PI) / 180;
  const dLng = ((coord2.lng - coord1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((coord1.lat * Math.PI) / 180) *
      Math.cos((coord2.lat * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(2));
}

const STORAGE_KEY = 'bt_device_gps_coords';

export function useDeviceLocation(): DeviceLocationState {
  const [coords, setCoords] = useState<{ lat: number; lng: number }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
          return parsed;
        }
      }
    } catch {
      // fallback
    }
    return DEFAULT_FALLBACK_COORDS;
  });

  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [status, setStatus] = useState<'locating' | 'locked' | 'denied' | 'simulated' | 'error'>('locating');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isWatching, setIsWatching] = useState<boolean>(true);
  const [timestamp, setTimestamp] = useState<number | null>(null);

  const requestPosition = useCallback(() => {
    if (!('geolocation' in navigator)) {
      setStatus('simulated');
      setErrorMessage('Browser tidak mendukung Geolocation API. Menggunakan koordinat simulasi.');
      return;
    }

    setStatus('locating');
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setCoords(newCoords);
        setAccuracy(Math.round(pos.coords.accuracy));
        setStatus('locked');
        setTimestamp(pos.timestamp);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(newCoords));
        } catch {
          // ignore storage error
        }
      },
      (err) => {
        console.warn('Geolocation acquisition error:', err.message);
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied');
          setErrorMessage('Izin lokasi GPS belum diizinkan oleh peramban. Menggunakan titik koordinat standar.');
        } else {
          setStatus('simulated');
          setErrorMessage('Gagal memperoleh sinyal GPS akurat. Menggunakan koordinat tetangga.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 15000,
      }
    );
  }, []);

  // Request once on mount; only attach watchPosition after location is locked to avoid double permission prompts
  useEffect(() => {
    requestPosition();
  }, [requestPosition]);

  useEffect(() => {
    if (status !== 'locked' || !('geolocation' in navigator)) {
      setIsWatching(false);
      return;
    }

    let watchId: number | null = null;
    try {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const newCoords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          };
          setCoords(newCoords);
          setAccuracy(Math.round(pos.coords.accuracy));
          setTimestamp(pos.timestamp);
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(newCoords));
          } catch {
            // ignore
          }
        },
        (err) => {
          console.warn('Geolocation watch error:', err.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 20000,
          maximumAge: 15000,
        }
      );
      setIsWatching(true);
    } catch {
      setIsWatching(false);
    }

    return () => {
      if (watchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [status]);

  const setUserCoordsManual = useCallback((newCoords: { lat: number; lng: number }) => {
    setCoords(newCoords);
    setStatus('locked');
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newCoords));
    } catch {
      // ignore
    }
  }, []);

  return {
    coords,
    accuracy,
    status,
    errorMessage,
    isWatching,
    timestamp,
    refreshLocation: requestPosition,
    setUserCoordsManual,
  };
}
