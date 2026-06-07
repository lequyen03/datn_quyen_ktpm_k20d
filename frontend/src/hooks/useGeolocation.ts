// hooks/useGeolocation.ts
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

export const useGeolocation = () => {
  const [location, setLocation] = useState({ lat: 0, lng: 0, loading: true, error: false });

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setLocation(prev => ({ ...prev, loading: false, error: true }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude, loading: false, error: false }),
      () => {
        setLocation(prev => ({ ...prev, loading: false, error: true }));
        toast.error("Bác bật GPS lên thì máy mới hiểu bác đang ở đâu!");
      },
      { enableHighAccuracy: true }
    );
  }, []);

  return location;
};