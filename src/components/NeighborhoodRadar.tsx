import { FC, useState, useEffect, useMemo } from 'react';
import {
  APIProvider,
  Map,
  AdvancedMarker,
  useMap,
} from '@vis.gl/react-google-maps';
import {
  MapPin,
  Navigation,
  Wrench,
  Coffee,
  Heart,
  ShieldCheck,
  Clock,
  Sparkles,
  Layers,
  Radio,
  LocateFixed,
  RefreshCw,
  Maximize2,
  Minimize2,
  ExternalLink,
  Info,
  CheckCircle2,
} from 'lucide-react';
import { TaskItem, UserProfile } from '../types';
import { getOffsetCoords, computeDistanceKm, DEFAULT_FALLBACK_COORDS } from '../hooks/useDeviceLocation';

interface NeighborhoodRadarProps {
  maxRadiusKm: number;
  onRadiusChange: (km: number) => void;
  tasks: TaskItem[];
  helpers: UserProfile[];
  onSelectTask: (task: TaskItem) => void;
  onSelectHelper: (helper: UserProfile) => void;
  selectedTaskId?: string;
  selectedHelperId?: string;
  userMode: 'requester' | 'helper';
  userCoords?: { lat: number; lng: number };
  gpsStatus?: 'locating' | 'locked' | 'denied' | 'simulated' | 'error';
  gpsAccuracy?: number | null;
  onRefreshGps?: () => void;
}

// Controller component to smoothly pan and zoom Google Map
function MapController({
  center,
  zoom,
}: {
  center: { lat: number; lng: number };
  zoom: number;
}) {
  const map = useMap();

  useEffect(() => {
    if (map) {
      map.panTo(center);
    }
  }, [map, center.lat, center.lng]);

  useEffect(() => {
    if (map) {
      map.setZoom(zoom);
    }
  }, [map, zoom]);

  return null;
}

const GOOGLE_MAPS_API_KEY =
  import.meta.env.VITE_GOOGLE_MAPS_API_KEY ||
  'AIzaSyBE-rUjj4CP589x5gMKlR61_OJtdtCExS4';

export const NeighborhoodRadar: FC<NeighborhoodRadarProps> = ({
  maxRadiusKm,
  onRadiusChange,
  tasks,
  helpers,
  onSelectTask,
  onSelectHelper,
  selectedTaskId,
  selectedHelperId,
  userCoords = DEFAULT_FALLBACK_COORDS,
  gpsStatus = 'locked',
  gpsAccuracy = null,
  onRefreshGps,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'tasks' | 'helpers'>('all');
  const [mapType, setMapType] = useState<'roadmap' | 'satellite' | 'hybrid'>('roadmap');
  const [showRadarSweep, setShowRadarSweep] = useState(true);
  const [isExpanded, setIsExpanded] = useState(false);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>(userCoords);
  const [resolvedAreaName, setResolvedAreaName] = useState<string>('');
  const [hoveredEntity, setHoveredEntity] = useState<{
    type: 'task' | 'helper';
    title: string;
    distance: number;
    priceOrRate?: string;
    subtitle: string;
    lat: number;
    lng: number;
    rawItem: TaskItem | UserProfile;
  } | null>(null);

  // Sync map center when userCoords updates
  useEffect(() => {
    if (userCoords?.lat && userCoords?.lng) {
      setMapCenter(userCoords);

      // Attempt reverse geocoding via Google Maps API if loaded
      const resolveAddress = () => {
        try {
          const g = (window as unknown as { google?: { maps?: { Geocoder: new () => { geocode: (req: unknown, cb: (res: Array<{ formatted_address?: string; address_components?: Array<{ long_name: string; types: string[] }> }>, status: string) => void) => void } } } }).google;
          if (g?.maps?.Geocoder) {
            const geocoder = new g.maps.Geocoder();
            geocoder.geocode({ location: userCoords }, (results, status) => {
              if (status === 'OK' && results && results[0]) {
                const comp = results[0].address_components || [];
                const sublocality = comp.find((c) => c.types.includes('sublocality') || c.types.includes('neighborhood') || c.types.includes('administrative_area_level_4'))?.long_name;
                const locality = comp.find((c) => c.types.includes('locality') || c.types.includes('administrative_area_level_3'))?.long_name;
                const city = comp.find((c) => c.types.includes('administrative_area_level_2'))?.long_name;
                if (sublocality && (locality || city)) {
                  setResolvedAreaName(`${sublocality}, ${locality || city}`);
                } else if (results[0].formatted_address) {
                  const parts = results[0].formatted_address.split(',');
                  setResolvedAreaName(parts.slice(0, 2).join(',').trim());
                }
              }
            });
          }
        } catch {
          // ignore geocode failure
        }
      };

      resolveAddress();
      const timer = setTimeout(resolveAddress, 1500);
      return () => clearTimeout(timer);
    }
  }, [userCoords.lat, userCoords.lng]);

  // Compute zoom level matching the radar radius
  const zoomLevel = useMemo(() => {
    switch (maxRadiusKm) {
      case 1:
        return 15.2;
      case 2:
        return 14.3;
      case 3:
        return 13.8;
      case 5:
      default:
        return 13.0;
    }
  }, [maxRadiusKm]);

  // Calculate actual GPS coordinates for tasks relative to detected device GPS
  const tasksWithCoords = useMemo(() => {
    return (tasks || []).map((t, idx) => {
      if (t.coords?.lat && t.coords?.lng) {
        const dist = computeDistanceKm(userCoords, t.coords);
        return { ...t, calculatedCoords: t.coords, actualDistanceKm: dist };
      }

      // Project based on mapCoords offset & distance
      const dx = (t.mapCoords?.x ?? 50) - 50;
      const dy = (t.mapCoords?.y ?? 50) - 50;
      let bearing = (Math.atan2(dx, -dy) * 180) / Math.PI;
      if (bearing < 0) bearing += 360;

      // Realistic distance scaling
      const distKm = Math.min(maxRadiusKm * 0.95, t.distanceKm || (0.3 + (idx * 0.25) % 2.5));
      const calculated = getOffsetCoords(userCoords, distKm, bearing);
      return {
        ...t,
        calculatedCoords: calculated,
        actualDistanceKm: distKm,
      };
    });
  }, [tasks, userCoords, maxRadiusKm]);

  // Calculate actual GPS coordinates for helpers relative to detected device GPS
  const helpersWithCoords = useMemo(() => {
    const bearings = [35, 125, 215, 305, 75, 160, 250, 330];
    return (helpers || []).map((h, idx) => {
      if (h.coords?.lat && h.coords?.lng) {
        const dist = computeDistanceKm(userCoords, h.coords);
        return { ...h, calculatedCoords: h.coords, actualDistanceKm: dist };
      }

      const bearing = bearings[idx % bearings.length];
      const distKm = Math.min(maxRadiusKm * 0.9, h.distanceKm || (0.25 + (idx * 0.3) % 2.0));
      const calculated = getOffsetCoords(userCoords, distKm, bearing);
      return {
        ...h,
        calculatedCoords: calculated,
        actualDistanceKm: distKm,
      };
    });
  }, [helpers, userCoords, maxRadiusKm]);

  // Filter items within selected radius
  const filteredTasks = useMemo(() => {
    return tasksWithCoords.filter((t) => t.actualDistanceKm <= maxRadiusKm);
  }, [tasksWithCoords, maxRadiusKm]);

  const filteredHelpers = useMemo(() => {
    return helpersWithCoords.filter((h) => h.actualDistanceKm <= maxRadiusKm);
  }, [helpersWithCoords, maxRadiusKm]);

  // Recentering to user's detected GPS
  const handleRecenterToGps = () => {
    setMapCenter({ ...userCoords });
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden mb-6 transition-all duration-300">
      {/* Radar Control Header */}
      <div className="p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r from-slate-50 via-white to-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
            <h2 className="font-bold text-slate-900 text-base sm:text-lg flex items-center gap-2">
              Radar Hiperlokal Google Maps Aktual
            </h2>

            {/* GPS Signal Status Badge */}
            {gpsStatus === 'locked' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
                <LocateFixed className="w-3 h-3 text-emerald-600 animate-pulse" />
                <span>GPS Perangkat Aktif</span>
                {gpsAccuracy !== null && (
                  <span className="text-emerald-600/80 font-normal">
                    (±{gpsAccuracy}m)
                  </span>
                )}
              </span>
            )}
            {gpsStatus === 'locating' && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
                <RefreshCw className="w-3 h-3 animate-spin text-amber-600" />
                <span>Mendeteksi GPS...</span>
              </span>
            )}
            {(gpsStatus === 'denied' || gpsStatus === 'simulated') && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-300">
                <MapPin className="w-3 h-3 text-slate-500" />
                <span>Titik Pusat Radar Google Maps</span>
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5 flex-wrap">
            {resolvedAreaName && (
              <>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" />
                  {resolvedAreaName}
                </span>
                <span className="text-slate-400">•</span>
              </>
            )}
            <span>Pusat Koordinat:</span>
            <span className="font-mono font-bold text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded text-[11px]">
              {userCoords.lat.toFixed(6)}, {userCoords.lng.toFixed(6)}
            </span>
            <span className="text-slate-400">•</span>
            <span>
              Jangkauan Radius: <strong className="text-emerald-700 font-bold">{maxRadiusKm} km</strong>
            </span>
          </p>
        </div>

        {/* Action Controls & Radius Selector */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Re-center GPS Button */}
          <button
            type="button"
            onClick={handleRecenterToGps}
            title="Pusatkan peta ke koordinat GPS Anda"
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-emerald-50 hover:border-emerald-300 text-slate-700 hover:text-emerald-800 text-xs font-semibold flex items-center gap-1.5 transition-all shadow-2xs cursor-pointer"
          >
            <LocateFixed className="w-3.5 h-3.5 text-emerald-600" />
            <span>Pusatkan GPS</span>
          </button>

          {/* Refresh GPS Button */}
          {onRefreshGps && (
            <button
              type="button"
              onClick={onRefreshGps}
              title="Perbarui deteksi GPS perangkat"
              className="p-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 text-xs font-semibold flex items-center justify-center transition-all shadow-2xs cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${gpsStatus === 'locating' ? 'animate-spin text-emerald-600' : ''}`} />
            </button>
          )}

          {/* Radius Selector Pills */}
          <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs">
            <div className="flex items-center gap-1 text-[11px] text-slate-500 font-medium px-1.5">
              <Navigation className="w-3 h-3 text-emerald-600" />
              <span>Radius:</span>
            </div>
            {[1, 2, 3, 5].map((km) => (
              <button
                key={km}
                id={`radius-pill-${km}`}
                onClick={() => onRadiusChange(km)}
                className={`px-2 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  maxRadiusKm === km
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {km} km
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Grid: Interactive Google Maps Radar Canvas (Col 8) + Activity Feed (Col 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Google Maps Interactive Radar Canvas */}
        <div
          className={`lg:col-span-7 xl:col-span-8 relative bg-slate-950 overflow-hidden select-none transition-all duration-300 ${
            isExpanded ? 'min-h-[580px] h-[580px]' : 'min-h-[440px] sm:min-h-[480px] h-[480px]'
          }`}
        >
          {/* Google Maps Layer */}
          <APIProvider
            apiKey={GOOGLE_MAPS_API_KEY}
            solutionChannel="GMP_aistudio_build"
          >
            <Map
              mapId="DEMO_MAP_ID"
              center={mapCenter}
              zoom={zoomLevel}
              mapTypeId={mapType}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              className="w-full h-full"
              gestureHandling="greedy"
              disableDefaultUI={false}
              zoomControl={true}
              mapTypeControl={false}
              streetViewControl={false}
              fullscreenControl={false}
            >
              <MapController center={mapCenter} zoom={zoomLevel} />

              {/* USER GPS ADVANCED MARKER (CENTER BEACON) */}
              <AdvancedMarker
                position={userCoords}
                title={`Lokasi GPS Anda (${userCoords.lat.toFixed(5)}, ${userCoords.lng.toFixed(5)})`}
                onClick={handleRecenterToGps}
              >
                <div className="relative flex flex-col items-center cursor-pointer group">
                  {/* Pulsing Beacon Rings */}
                  <span className="animate-ping absolute -inset-2 rounded-full bg-emerald-400 opacity-60 pointer-events-none"></span>
                  <div className="w-10 h-10 rounded-full bg-emerald-600 border-2 border-white flex items-center justify-center text-white shadow-xl ring-4 ring-emerald-500/40 relative z-20">
                    <MapPin className="w-5 h-5 fill-white" />
                  </div>
                  <div className="mt-1 px-2 py-0.5 rounded-full bg-slate-900/90 backdrop-blur-xs border border-emerald-500/60 text-[10px] font-bold text-emerald-300 whitespace-nowrap shadow-md z-30">
                    Posisi GPS Anda
                  </div>
                </div>
              </AdvancedMarker>

              {/* TASK ADVANCED MARKERS */}
              {filteredTasks.map((task) => {
                const isSelected = selectedTaskId === task.id;
                const isCompanionship =
                  task.category === 'companionship' || task.category === 'elderly_care';

                return (
                  <AdvancedMarker
                    key={task.id}
                    position={task.calculatedCoords}
                    title={`${task.title} (Jarak: ${task.actualDistanceKm} km)`}
                    onClick={() => {
                      onSelectTask(task);
                      setMapCenter(task.calculatedCoords);
                    }}
                  >
                    <div
                      onMouseEnter={() =>
                        setHoveredEntity({
                          type: 'task',
                          title: task.title,
                          distance: task.actualDistanceKm,
                          priceOrRate: `Rp ${task.budget.toLocaleString('id-ID')}${task.pricingType === 'hourly' ? '/jam' : ''}`,
                          subtitle: task.categoryLabel,
                          lat: task.calculatedCoords.lat,
                          lng: task.calculatedCoords.lng,
                          rawItem: task,
                        })
                      }
                      onMouseLeave={() => setHoveredEntity(null)}
                      className="relative cursor-pointer group transition-transform duration-200 hover:scale-125 z-20"
                    >
                      <div
                        className={`flex items-center gap-1 px-2 py-1 rounded-full border-2 shadow-lg transition-all ${
                          isSelected
                            ? 'bg-amber-400 border-white ring-4 ring-amber-400/50 scale-110 text-slate-950 font-bold'
                            : isCompanionship
                              ? 'bg-amber-500 border-amber-100 text-slate-950 font-semibold'
                              : 'bg-emerald-600 border-white text-white font-semibold'
                        }`}
                      >
                        {isCompanionship ? (
                          <Coffee className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                        ) : task.category === 'elderly_care' ? (
                          <Heart className="w-3.5 h-3.5 text-slate-950 shrink-0" />
                        ) : (
                          <Wrench className="w-3.5 h-3.5 text-white shrink-0" />
                        )}
                        <span className="text-[10px] whitespace-nowrap">
                          Rp {(task.budget / 1000).toFixed(0)}k
                        </span>
                      </div>

                      {/* Tooltip on Hover */}
                      <div className="hidden group-hover:block absolute left-1/2 -top-9 -translate-x-1/2 bg-slate-900/95 text-white text-[10px] px-2.5 py-1 rounded-lg shadow-xl whitespace-nowrap z-40 border border-slate-700 pointer-events-none">
                        <div className="font-bold truncate max-w-[180px]">{task.title}</div>
                        <div className="text-slate-300 text-[9px]">
                          {(task.actualDistanceKm * 1000).toFixed(0)}m dari Anda • {task.locationName}
                        </div>
                      </div>
                    </div>
                  </AdvancedMarker>
                );
              })}

              {/* HELPER ADVANCED MARKERS */}
              {filteredHelpers.map((helper) => {
                const isSelected = selectedHelperId === helper.id;

                return (
                  <AdvancedMarker
                    key={helper.id}
                    position={helper.calculatedCoords}
                    title={`${helper.name} (Jarak: ${helper.actualDistanceKm} km)`}
                    onClick={() => {
                      onSelectHelper(helper);
                      setMapCenter(helper.calculatedCoords);
                    }}
                  >
                    <div
                      onMouseEnter={() =>
                        setHoveredEntity({
                          type: 'helper',
                          title: helper.name,
                          distance: helper.actualDistanceKm,
                          priceOrRate: helper.hourlyRate
                            ? `Rp ${helper.hourlyRate.toLocaleString('id-ID')}/jam`
                            : 'Nego Ramah',
                          subtitle: helper.skills.slice(0, 2).join(', '),
                          lat: helper.calculatedCoords.lat,
                          lng: helper.calculatedCoords.lng,
                          rawItem: helper,
                        })
                      }
                      onMouseLeave={() => setHoveredEntity(null)}
                      className="relative cursor-pointer group transition-transform duration-200 hover:scale-125 z-20"
                    >
                      <div
                        className={`p-0.5 rounded-full border-2 transition-all ${
                          isSelected
                            ? 'border-emerald-400 ring-4 ring-emerald-400/50 scale-110'
                            : 'border-white shadow-lg bg-white'
                        }`}
                      >
                        <img
                          src={helper.avatar}
                          alt={helper.name}
                          className="w-8 h-8 rounded-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        {helper.idVerified && (
                          <span
                            className="absolute -top-1 -right-1 bg-emerald-500 text-white p-0.5 rounded-full text-[8px] border border-white"
                            title="Terverifikasi e-KTP"
                          >
                            ✓
                          </span>
                        )}
                      </div>

                      {/* Tooltip on Hover */}
                      <div className="hidden group-hover:block absolute left-1/2 -top-9 -translate-x-1/2 bg-slate-900/95 text-white text-[10px] px-2.5 py-1 rounded-lg shadow-xl whitespace-nowrap z-40 border border-slate-700 pointer-events-none">
                        <div className="font-bold flex items-center gap-1">
                          <span>{helper.name}</span>
                          <span className="text-amber-400">★ {helper.rating}</span>
                        </div>
                        <div className="text-slate-300 text-[9px]">
                          {(helper.actualDistanceKm * 1000).toFixed(0)}m • {helper.neighborhood}
                        </div>
                      </div>
                    </div>
                  </AdvancedMarker>
                );
              })}
            </Map>
          </APIProvider>

          {/* RADAR HUD SWEEP & RANGE RINGS OVERLAY */}
          {showRadarSweep && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden z-10">
              {/* Animated Rotating Sweep Scanner Beam */}
              <div
                className="absolute w-[600px] h-[600px] sm:w-[720px] sm:h-[720px] rounded-full pointer-events-none animate-[spin_7s_linear_infinite] opacity-35"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0deg, transparent 270deg, rgba(16, 185, 129, 0.4) 360deg)',
                }}
              ></div>

              {/* Concentric Distance Range Rings */}
              <div className="relative w-[340px] h-[340px] sm:w-[420px] sm:h-[420px] rounded-full border border-emerald-500/30 flex items-center justify-center pointer-events-none">
                {/* Outer Ring Tag */}
                <span className="absolute top-1 text-[9px] font-mono text-emerald-400/80 bg-slate-950/70 px-1 rounded backdrop-blur-xs">
                  {maxRadiusKm} KM
                </span>

                {/* Middle Ring 2 */}
                <div className="w-2/3 h-2/3 rounded-full border border-dashed border-emerald-500/35 flex items-center justify-center relative">
                  <span className="absolute top-1 text-[8px] font-mono text-emerald-400/70 bg-slate-950/70 px-1 rounded backdrop-blur-xs">
                    {(maxRadiusKm * 0.66).toFixed(1)} KM
                  </span>

                  {/* Middle Ring 1 */}
                  <div className="w-1/2 h-1/2 rounded-full border border-emerald-500/40 flex items-center justify-center relative">
                    <span className="absolute top-1 text-[8px] font-mono text-emerald-400/70 bg-slate-950/70 px-1 rounded backdrop-blur-xs">
                      {(maxRadiusKm * 0.33).toFixed(1)} KM
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TOP RIGHT FLOATING CONTROLS: Radar Sweep Toggle & Map Types */}
          <div className="absolute top-3 right-3 z-30 flex items-center gap-1.5 bg-slate-900/85 backdrop-blur-md p-1.5 rounded-xl border border-slate-700/80 shadow-lg">
            {/* Radar Sweep Toggle */}
            <button
              type="button"
              onClick={() => setShowRadarSweep(!showRadarSweep)}
              title={showRadarSweep ? 'Sembunyikan efek sapuan radar' : 'Aktifkan efek sapuan radar'}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                showRadarSweep
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Radio className={`w-3.5 h-3.5 ${showRadarSweep ? 'animate-pulse' : ''}`} />
              <span className="hidden sm:inline">Radar HUD</span>
            </button>

            {/* Map Style Selector */}
            <div className="flex items-center gap-1 bg-slate-800/80 p-0.5 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={() => setMapType('roadmap')}
                title="Peta Jalan Google Maps"
                className={`px-2 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  mapType === 'roadmap' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Jalan
              </button>
              <button
                type="button"
                onClick={() => setMapType('satellite')}
                title="Foto Satelit Google Maps"
                className={`px-2 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  mapType === 'satellite' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Satelit
              </button>
              <button
                type="button"
                onClick={() => setMapType('hybrid')}
                title="Peta Satelit Hibrida dengan Nama Jalan"
                className={`px-2 py-1 rounded text-[11px] font-semibold transition-all cursor-pointer ${
                  mapType === 'hybrid' ? 'bg-white text-slate-950 shadow-2xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Hibrida
              </button>
            </div>

            {/* Expand / Minimize Map Height */}
            <button
              type="button"
              onClick={() => setIsExpanded(!isExpanded)}
              title={isExpanded ? 'Kecilkan tinggi peta' : 'Perluas tinggi peta'}
              className="p-1 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* BOTTOM LEFT: RADAR LEGEND */}
          <div className="absolute bottom-3 left-3 z-30 bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-2.5 text-[11px] text-slate-300 flex flex-wrap items-center gap-3 shadow-lg">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-600 border border-white inline-block"></span>
              <span>Posisi GPS Anda</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block"></span>
              <span>Tugas Rumah</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block"></span>
              <span>Kawan / Ngobrol</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 border border-white inline-block"></span>
              <span>Mitra Warga</span>
            </div>
          </div>

          {/* FLOATING HOVER / SELECTION PREVIEW DRAWER (BOTTOM RIGHT) */}
          {hoveredEntity && (
            <div className="absolute bottom-3 right-3 z-30 max-w-[280px] bg-slate-900/95 backdrop-blur-md border border-emerald-500/50 rounded-xl p-3 shadow-2xl text-white animate-in fade-in slide-in-from-bottom-2 duration-200">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                    {hoveredEntity.type === 'task' ? 'Tugas Sekitar' : 'Mitra Tetangga'}
                  </span>
                  <h4 className="font-bold text-xs text-white line-clamp-1 mt-0.5">
                    {hoveredEntity.title}
                  </h4>
                </div>
                {hoveredEntity.priceOrRate && (
                  <span className="text-xs font-bold text-amber-400 shrink-0">
                    {hoveredEntity.priceOrRate}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-300 mt-1 line-clamp-1">
                {hoveredEntity.subtitle}
              </p>
              <div className="mt-2 pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] text-slate-400">
                <span className="flex items-center gap-1 text-emerald-300 font-semibold">
                  <Navigation className="w-3 h-3" />
                  {(hoveredEntity.distance * 1000).toFixed(0)}m dari GPS Anda
                </span>
                <span className="text-slate-400 font-mono text-[9px]">
                  {hoveredEntity.lat.toFixed(4)}, {hoveredEntity.lng.toFixed(4)}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Side Panel: Quick Hyper-Local Neighborhood Feed (Col 5 / Col 4) */}
        <div className="lg:col-span-5 xl:col-span-4 p-4 sm:p-5 flex flex-col justify-between bg-white border-t lg:border-t-0 lg:border-l border-slate-100">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Aktivitas Terdekat ({filteredTasks.length + filteredHelpers.length} entitas)
              </span>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                <Clock className="w-3 h-3 inline" />
                Respon Rata-rata: 8 Menit
              </div>
            </div>

            {/* Quick List Tabs */}
            <div className="flex items-center gap-1 border-b border-slate-100 pb-2 mb-3">
              <button
                id="radar-tab-all"
                onClick={() => setActiveTab('all')}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  activeTab === 'all'
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Semua ({filteredTasks.length + filteredHelpers.length})
              </button>
              <button
                id="radar-tab-tasks"
                onClick={() => setActiveTab('tasks')}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  activeTab === 'tasks'
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Tugas ({filteredTasks.length})
              </button>
              <button
                id="radar-tab-helpers"
                onClick={() => setActiveTab('helpers')}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                  activeTab === 'helpers'
                    ? 'bg-slate-100 text-slate-900 font-semibold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                Mitra ({filteredHelpers.length})
              </button>
            </div>

            {/* Feed Items with Actual Distances */}
            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {(activeTab === 'all' || activeTab === 'tasks') &&
                filteredTasks.slice(0, 4).map((task) => (
                  <div
                    key={task.id}
                    onClick={() => {
                      onSelectTask(task);
                      setMapCenter(task.calculatedCoords);
                    }}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer text-left flex items-start gap-2.5 ${
                      selectedTaskId === task.id
                        ? 'border-emerald-500 bg-emerald-50/50'
                        : 'border-slate-200/80 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${
                        task.category === 'companionship' || task.category === 'elderly_care'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {task.category === 'companionship' ? (
                        <Coffee className="w-4 h-4" />
                      ) : task.category === 'elderly_care' ? (
                        <Heart className="w-4 h-4" />
                      ) : (
                        <Wrench className="w-4 h-4" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold text-slate-900 truncate">
                          {task.title}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-700 shrink-0">
                          Rp {(task.budget / 1000).toFixed(0)}k
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-1">
                        <span className="flex items-center gap-0.5 text-emerald-700 font-bold">
                          <Navigation className="w-2.5 h-2.5 text-emerald-600" />
                          {(task.actualDistanceKm * 1000).toFixed(0)}m (GPS)
                        </span>
                        <span>•</span>
                        <span className="truncate">{task.locationName}</span>
                      </div>
                    </div>
                  </div>
                ))}

              {(activeTab === 'all' || activeTab === 'helpers') &&
                filteredHelpers.slice(0, 4).map((helper) => (
                  <div
                    key={helper.id}
                    onClick={() => {
                      onSelectHelper(helper);
                      setMapCenter(helper.calculatedCoords);
                    }}
                    className={`p-2.5 rounded-xl border transition-all cursor-pointer text-left flex items-start gap-2.5 ${
                      selectedHelperId === helper.id
                        ? 'border-teal-500 bg-teal-50/50'
                        : 'border-slate-200/80 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <img
                      src={helper.avatar}
                      alt={helper.name}
                      className="w-8 h-8 rounded-full object-cover shrink-0 mt-0.5 border border-slate-200"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[11px] font-semibold text-slate-900 truncate flex items-center gap-1">
                          {helper.name}
                          {helper.idVerified && (
                            <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
                          )}
                        </span>
                        <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200/60 font-semibold px-1 rounded shrink-0">
                          ★ {helper.rating}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 truncate mt-0.5">
                        {helper.skills.slice(0, 2).join(' • ')}
                      </div>
                      <div className="text-[10px] text-emerald-700 font-medium mt-0.5 flex items-center gap-1">
                        <Navigation className="w-2.5 h-2.5" />
                        <span>{(helper.actualDistanceKm * 1000).toFixed(0)}m dari GPS ({helper.neighborhood})</span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Hyper-Local Distance Transport Guarantee note */}
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Lokasi Aktual Google Maps</span>
            </span>
            <span className="font-semibold text-slate-800">
              100% Tetangga Terdekat
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
