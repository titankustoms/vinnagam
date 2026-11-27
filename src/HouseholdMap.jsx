import React, { useEffect, useRef } from 'react';
import { circleMarker, map, tileLayer } from 'leaflet';
import 'leaflet/dist/leaflet.css';

const VILLAGE_CENTER = [11.2758, 77.5831];

export default function HouseholdMap({ lat, lng, onSelect, lang }) {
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
    if (lat === '' || lng === '' || !Number.isFinite(Number(lat)) || !Number.isFinite(Number(lng))
      || Math.abs(Number(lat)) > 90 || Math.abs(Number(lng)) > 180) {
      marker.current?.remove();
      marker.current = null;
      return;
    }
    const point = [Number(lat), Number(lng)];
    if (marker.current) marker.current.setLatLng(point);
    else marker.current = circleMarker(point, { radius: 9, color: '#0F4C3A', fillColor: '#D4AF37', fillOpacity: 1 }).addTo(instance);
    if (!instance.getBounds().contains(point)) instance.panTo(point);
  }, [lat, lng]);

  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-600">
        {lang === 'ta' ? 'உங்கள் வீட்டைக் குறிக்க வரைபடத்தைத் தொடவும் அல்லது கீழே ஆயத்தொலைவுகளை உள்ளிடவும்.' : 'Tap the map to mark your home, or enter its coordinates below.'}
      </p>
      <div ref={container} className="relative z-0 h-48 overflow-hidden rounded-lg" aria-label="Household location map" />
    </div>
  );
}
