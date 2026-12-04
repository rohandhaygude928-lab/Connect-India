import { useEffect, useRef, useState } from 'react';
import { LocateFixed, MapPin, ShieldCheck } from 'lucide-react';
import { distanceInKilometers, reverseGeocode } from '../services/location.js';

function getGeolocationError(error) {
  if (error.code === 1) return 'Location permission was denied. Allow location access in your browser settings and try again.';
  if (error.code === 2) return 'Your current location is unavailable. Check your device location settings and try again.';
  if (error.code === 3) return 'Location lookup timed out. Try again when your signal is stronger.';
  return 'Unable to access your location. Use a secure connection and try again.';
}

export default function LiveLocationControl({ onLocation, className = '' }) {
  const [enabled, setEnabled] = useState(false);
  const [status, setStatus] = useState('off');
  const [location, setLocation] = useState(null);
  const [place, setPlace] = useState(null);
  const [placeStatus, setPlaceStatus] = useState('idle');
  const [error, setError] = useState('');
  const onLocationRef = useRef(onLocation);

  useEffect(() => {
    onLocationRef.current = onLocation;
  }, [onLocation]);

  useEffect(() => {
    if (!enabled) return undefined;
    if (!navigator.geolocation) return undefined;

    let active = true;
    let watchId = null;
    let latestLocation = null;
    let resolvedAddress = {};
    let lastLookup = null;
    let lookupController = null;

    async function updatePosition(position) {
      if (!active) return;
      const current = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
      };
      latestLocation = current;
      setLocation(current);
      setStatus('active');
      setError('');
      onLocationRef.current?.({ ...current, ...resolvedAddress });

      const now = Date.now();
      const shouldResolvePlace = !lastLookup
        || distanceInKilometers(lastLookup.location, current) >= 2
        || now - lastLookup.time >= 60_000;
      if (!shouldResolvePlace) return;

      lookupController?.abort();
      lookupController = new AbortController();
      lastLookup = { location: current, time: now };
      setPlace(null);
      setPlaceStatus('loading');

      try {
        const resolvedPlace = await reverseGeocode(current.latitude, current.longitude, lookupController.signal);
        if (!active || lookupController.signal.aborted) return;
        resolvedAddress = resolvedPlace;
        setPlace(resolvedPlace);
        setPlaceStatus(resolvedPlace.displayName ? 'ready' : 'unavailable');
        onLocationRef.current?.({ ...latestLocation, ...resolvedPlace });
      } catch (lookupError) {
        if (lookupError.name === 'AbortError' || !active) return;
        setPlaceStatus('unavailable');
      }
    }

    function handlePositionError(geolocationError) {
      if (!active) return;
      setStatus('error');
      setError(getGeolocationError(geolocationError));
      setEnabled(false);
      onLocationRef.current?.(null);
    }

    try {
      watchId = navigator.geolocation.watchPosition(updatePosition, handlePositionError, {
        enableHighAccuracy: false,
        maximumAge: 15_000,
        timeout: 20_000,
      });
    } catch (geolocationError) {
      const message = geolocationError instanceof Error ? geolocationError.message : 'Unable to access your location.';
      queueMicrotask(() => {
        if (!active) return;
        setStatus('error');
        setError(message);
      });
    }

    return () => {
      active = false;
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      lookupController?.abort();
    };
  }, [enabled]);

  function toggleLocation() {
    setError('');
    if (enabled) {
      setEnabled(false);
      setStatus('off');
      setLocation(null);
      setPlace(null);
      setPlaceStatus('idle');
      onLocationRef.current?.(null);
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('error');
      setError('This browser does not support location access.');
      return;
    }
    setLocation(null);
    setPlace(null);
    setPlaceStatus('idle');
    setStatus('locating');
    setEnabled(true);
  }

  const statusText = status === 'locating'
    ? 'Waiting for browser location permission...'
    : status === 'active'
      ? 'Live location is on.'
      : status === 'error'
        ? 'Location is off.'
        : 'Location is off.';

  return (
    <div className={`live-location-control${className ? ` ${className}` : ''}`}>
      <button
        type="button"
        className={`btn ${enabled ? 'btn-primary' : 'btn-outline'} live-location-toggle`}
        onClick={toggleLocation}
        aria-pressed={enabled}
      >
        {enabled ? <MapPin size={16} /> : <LocateFixed size={16} />}
        {enabled ? 'Turn Live Location Off' : 'Use / Show Live Location'}
      </button>
      <small className="live-location-privacy">
        Coordinates are sent to OpenStreetMap Nominatim to resolve an approximate place name.
      </small>
      <p className="live-location-status" role="status">{statusText}</p>
      {location && (
        <div className="live-location-readout" role="status">
          <strong><MapPin size={15} /> {place?.displayName || (placeStatus === 'loading' ? 'Resolving place name...' : 'Location coordinates')}</strong>
          <span>Lat {location.latitude.toFixed(5)} · Long {location.longitude.toFixed(5)}{Number.isFinite(location.accuracy) ? ` · ±${Math.round(location.accuracy)} m` : ''}</span>
          {placeStatus === 'unavailable' && <small>Place lookup unavailable; coordinates are still available.</small>}
        </div>
      )}
      {error && <p className="live-location-error" role="alert">{error}</p>}
      {status === 'active' && place?.state && <small className="live-location-region"><ShieldCheck size={13} /> {place.state}</small>}
    </div>
  );
}
