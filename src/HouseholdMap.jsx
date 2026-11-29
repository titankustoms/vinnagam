import React, { useEffect, useRef, useState } from 'react';
import { circleMarker, map, tileLayer } from 'leaflet';
import 'leaflet/dist/leaflet.css';

const VILLAGE_CENTER = [11.2758, 77.5831];

export default function HouseholdMap({ lat, lng, onSelect, lang }) {
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const tamil = lang === 'ta';
  const pinSet = lat !== '' && lng !== '' && Number.isFinite(Number(lat)) && Number.isFinite(Number(lng))
    && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180;
  const container = useRef(null);
  const leaflet = useRef(null);
  const marker = useRef(null);
  const callback = useRef(onSelect);
  callback.current = onSelect;

  useEffect(() => {
    const instance = map(container.current, { scrollWheelZoom: false }).setView(VILLAGE_CENTER, 14);
    tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(instance);
    instance.on('click', ({ latlng }) => callback.current(latlng.lat.toFixed(6), latlng.lng.toFixed(6)));
    leaflet.current = instance;
    return () => {
      instance.remove();
      leaflet.current = null;
      marker.current = null;
    };
  }, []);

  useEffect(() => {
    const instance = leaflet.current;
    if (!pinSet) {
      marker.current?.remove();
      marker.current = null;
      return;
    }
    const point = [Number(lat), Number(lng)];
    if (marker.current) marker.current.setLatLng(point);
    else marker.current = circleMarker(point, { radius: 9, color: '#0F4C3A', fillColor: '#D4AF37', fillOpacity: 1 }).addTo(instance);
    if (!instance.getBounds().contains(point)) instance.panTo(point);
  }, [lat, lng, pinSet]);

  const locate = () => {
    if (!navigator.geolocation) {
      setLocationError(tamil ? 'வரைபடத்தில் உங்கள் வீட்டைத் தொடவும்.' : 'Location is unavailable. Tap your home on the map.');
      return;
    }
    setLocating(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (!leaflet.current) return;
      const { latitude, longitude } = coords;
      leaflet.current.setView([latitude, longitude], 16);
      callback.current(latitude.toFixed(6), longitude.toFixed(6));
      setLocating(false);
    }, () => {
      setLocating(false);
      setLocationError(tamil ? 'இருப்பிட அனுமதியைச் சரிபார்க்கவும் அல்லது வரைபடத்தைத் தொடவும்.' : 'Could not get your location. Check location permission or tap the map.');
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  };

  return (
    <div className="space-y-2">
      <button type="button" onClick={locate} disabled={locating}
        className="w-full rounded-xl bg-[#0F4C3A] px-3 py-2.5 text-sm font-bold text-white disabled:opacity-60">
        {locating ? (tamil ? 'இருப்பிடம் தேடப்படுகிறது…' : 'Finding your location…') : (tamil ? 'எனது தற்போதைய இருப்பிடத்தைப் பயன்படுத்து' : 'Use my current location')}
      </button>
      <p role="status" className="text-xs text-slate-600">
        {locationError || (pinSet
          ? (tamil ? 'இடம் தேர்ந்தெடுக்கப்பட்டது. மாற்ற வரைபடத்தைத் தொடவும்.' : 'Pin set. Tap the map to adjust it.')
          : (tamil ? 'அல்லது வரைபடத்தில் உங்கள் வீட்டைத் தொடவும்.' : 'Or tap your home on the map.'))}
      </p>
      <div ref={container} className="relative z-0 h-48 overflow-hidden rounded-lg" aria-label="Household location map" />
      {pinSet && <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${lat},${lng}`)}`}
        target="_blank" rel="noreferrer" className="text-xs font-semibold text-[#0F4C3A] underline">
        {tamil ? 'Google Maps-ல் இடத்தைப் பார்க்கவும்' : 'Check this pin in Google Maps'}
      </a>}
    </div>
  );
}
