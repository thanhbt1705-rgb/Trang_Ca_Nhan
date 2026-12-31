import { useEffect, useRef, useState } from "react";
import * as mapboxgl from "mapbox-gl/esm";
import "mapbox-gl/dist/mapbox-gl.css";
import MapboxGeocoder from "@mapbox/mapbox-gl-geocoder";
import "@mapbox/mapbox-gl-geocoder/dist/mapbox-gl-geocoder.css";
import L from "leaflet";

const HCM_LNG_LAT = [106.7009, 10.7769]; // [longitude, latitude] cho Mapbox
const HCM_LAT_LNG = [10.7769, 106.7009]; // [latitude, longitude] cho Leaflet

const ESRI_TILES =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";
const OSM_FR_TILES =
  "https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png";
const ESRI_ATTRIBUTION =
  "Tiles &copy; Esri &mdash; Source: Esri, TomTom, Garmin, OpenStreetMap";

function createPinIcon() {
  return L.divIcon({
    className: "custom-leaflet-pin",
    html: `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="#e11d48"/>
      <circle cx="14" cy="14" r="5.5" fill="#ffffff"/>
    </svg>`,
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -32],
  });
}

function formatPlaceLabel(properties) {
  const parts = [
    properties.name,
    properties.street,
    properties.district,
    properties.city || properties.state,
    properties.country,
  ].filter(Boolean);
  return Array.from(new Set(parts)).join(", ") || "Địa điểm đã chọn";
}

const GEOLOCATE_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 10000,
  maximumAge: 0,
};

function getGeolocationErrorMessage(error) {
  if (error?.code === 1) {
    return "Bạn đã chặn quyền Vị trí. Hãy bấm biểu tượng bên trái thanh địa chỉ → Vị trí (Location) → Cho phép.";
  }
  if (error?.code === 2) {
    return "Không lấy được tín hiệu vị trí. Bạn hãy thử lại hoặc bấm trực tiếp lên bản đồ để ghim.";
  }
  if (error?.code === 3) {
    return "Quá thời gian chờ định vị. Bạn hãy thử lại hoặc bấm trực tiếp lên bản đồ.";
  }
  return "Trình duyệt chưa hỗ trợ hoặc không thể lấy vị trí lúc này.";
}

function buildLocationStatus(coords) {
  const accuracy = Math.round(coords?.accuracy || 0);
  if (accuracy > 150) {
    const distanceLabel =
      accuracy >= 1000
        ? `${(accuracy / 1000).toFixed(1)} km`
        : `${accuracy} m`;
    return {
      type: "warn",
      text: `⚠️ Sai số khoảng ~${distanceLabel} (trên máy tính trình duyệt định vị theo Wi-Fi/IP nên dễ lệch). Hãy bấm trực tiếp lên bản đồ hoặc tìm địa chỉ để ghim đúng vị trí của bạn.`,
    };
  }
  return {
    type: "ok",
    text: `📍 Đã lấy vị trí hiện tại (sai số ~${accuracy} m). Nếu hơi lệch, bạn có thể bấm trực tiếp lên bản đồ để chỉnh lại.`,
  };
}

function triggerLocateMe({ setLocating, setGeoStatus, onLocated }) {
  if (typeof navigator === "undefined" || !navigator.geolocation) {
    setGeoStatus({
      type: "error",
      text: "Trình duyệt này không hỗ trợ định vị (Geolocation).",
    });
    return;
  }

  setLocating(true);
  setGeoStatus({
    type: "loading",
    text: "⏳ Đang lấy vị trí hiện tại (GPS / Wi-Fi)...",
  });

  navigator.geolocation.getCurrentPosition(
    (position) => {
      onLocated(position.coords);
      setLocating(false);
      setGeoStatus(buildLocationStatus(position.coords));
    },
    (error) => {
      setLocating(false);
      setGeoStatus({
        type: "error",
        text: getGeolocationErrorMessage(error),
      });
    },
    GEOLOCATE_OPTIONS,
  );
}

function MapGeoBanner({ status }) {
  if (!status) return null;
  return (
    <p
      className={`map-geo-status map-geo-status--${status.type}`}
      role={status.type === "error" || status.type === "warn" ? "alert" : "status"}
    >
      {status.text}
    </p>
  );
}

// Chế độ Mapbox GL JS chính thức (Buổi 9): dùng khi có VITE_MAPBOX_TOKEN hợp lệ
function MapboxCanvas({ token, isDark, onLocationChange, onMapError }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);
  const errorCallbackRef = useRef(onMapError);
  const prevDarkRef = useRef(isDark);

  const [locating, setLocating] = useState(false);
  const [geoStatus, setGeoStatus] = useState(null);

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    errorCallbackRef.current = onMapError;
  }, [onMapError]);

  useEffect(() => {
    if (!token || !containerRef.current) return;

    const map = new mapboxgl.Map({
      accessToken: token,
      container: containerRef.current,
      style: isDark
        ? "mapbox://styles/mapbox/dark-v11"
        : "mapbox://styles/mapbox/streets-v12",
      center: HCM_LNG_LAT,
      zoom: 12,
    });
    mapRef.current = map;
    map.addControl(new mapboxgl.NavigationControl());

    const geolocate = new mapboxgl.GeolocateControl({
      positionOptions: GEOLOCATE_OPTIONS,
      trackUserLocation: true,
      showUserHeading: true,
      showAccuracyCircle: true,
    });
    map.addControl(geolocate, "top-right");

    const marker = new mapboxgl.Marker({ color: "#e63946" })
      .setLngLat(HCM_LNG_LAT)
      .addTo(map);
    markerRef.current = marker;

    const geocoder = new MapboxGeocoder({
      accessToken: token,
      mapboxgl,
      marker: false,
      placeholder: "Tìm địa điểm...",
    });
    map.addControl(geocoder, "top-left");

    function handleGeolocate(position) {
      const { latitude: lat, longitude: lng } = position.coords;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lat, lng });
      setLocating(false);
      setGeoStatus(buildLocationStatus(position.coords));
    }

    function handleGeolocateError(error) {
      setLocating(false);
      setGeoStatus({
        type: "error",
        text: getGeolocationErrorMessage(error),
      });
    }

    geolocate.on("geolocate", handleGeolocate);
    geolocate.on("error", handleGeolocateError);

    function handleGeocoderResult(event) {
      const [lng, lat] = event.result.center;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lat, lng });
      setGeoStatus(null);
    }
    geocoder.on("result", handleGeocoderResult);

    function selectPoint(event) {
      const { lng, lat } = event.lngLat;
      marker.setLngLat([lng, lat]);
      callbackRef.current?.({ lat, lng });
      setGeoStatus(null);
    }
    map.on("click", selectPoint);

    function handleMapError(event) {
      const status = event?.error?.status;
      if (status === 401 || status === 403) {
        errorCallbackRef.current?.();
      }
    }
    map.on("error", handleMapError);
    map.on("load", () => map.resize());

    return () => {
      geolocate.off?.("geolocate", handleGeolocate);
      geolocate.off?.("error", handleGeolocateError);
      geocoder.off?.("result", handleGeocoderResult);
      map.off("click", selectPoint);
      map.off("error", handleMapError);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  useEffect(() => {
    if (!mapRef.current || prevDarkRef.current === isDark) return;
    prevDarkRef.current = isDark;
    mapRef.current.setStyle(
      isDark
        ? "mapbox://styles/mapbox/dark-v11"
        : "mapbox://styles/mapbox/streets-v12",
    );
  }, [isDark]);

  function handleLocateMe() {
    triggerLocateMe({
      setLocating,
      setGeoStatus,
      onLocated: (coords) => {
        const { latitude: lat, longitude: lng } = coords;
        if (mapRef.current && markerRef.current) {
          markerRef.current.setLngLat([lng, lat]);
          mapRef.current.flyTo({
            center: [lng, lat],
            zoom: coords.accuracy && coords.accuracy > 500 ? 14 : 16,
            essential: true,
          });
        }
        callbackRef.current?.({ lat, lng });
      },
    });
  }

  function handleCenterHcm() {
    if (mapRef.current && markerRef.current) {
      markerRef.current.setLngLat(HCM_LNG_LAT);
      mapRef.current.flyTo({
        center: HCM_LNG_LAT,
        zoom: 12,
        essential: true,
      });
    }
    callbackRef.current?.({ lat: HCM_LNG_LAT[1], lng: HCM_LNG_LAT[0] });
    setGeoStatus(null);
  }

  return (
    <div className="mini-map-wrapper">
      <div className="map-quick-actions">
        <button
          type="button"
          className="btn-locate-me"
          onClick={handleLocateMe}
          disabled={locating}
        >
          {locating ? "⏳ Đang định vị..." : "📍 Định vị của tôi"}
        </button>
        <button
          type="button"
          className="btn-reset-map"
          onClick={handleCenterHcm}
          title="Về trung tâm TP.HCM"
        >
          🎯 TP.HCM
        </button>
      </div>

      <MapGeoBanner status={geoStatus} />

      <div
        ref={containerRef}
        className="map-container"
        aria-label="Bản đồ Mapbox chọn vị trí"
      />
    </div>
  );
}

// Chế độ bản đồ Esri dự phòng (không cần token, không watermark) khi chưa có VITE_MAPBOX_TOKEN
function FallbackEsriMap({ onLocationChange }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const callbackRef = useRef(onLocationChange);

  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [locating, setLocating] = useState(false);
  const [geoStatus, setGeoStatus] = useState(null);

  useEffect(() => {
    callbackRef.current = onLocationChange;
  }, [onLocationChange]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    if (container._leaflet_id) {
      container._leaflet_id = null;
    }

    const map = L.map(container, {
      center: HCM_LAT_LNG,
      zoom: 12,
      zoomControl: true,
    });
    mapRef.current = map;

    const tileLayer = L.tileLayer(ESRI_TILES, {
      attribution: ESRI_ATTRIBUTION,
      maxZoom: 18,
    }).addTo(map);

    let errCount = 0;
    let switched = false;
    function handleTileError() {
      errCount += 1;
      if (!switched && errCount >= 3) {
        switched = true;
        tileLayer.setUrl(OSM_FR_TILES);
      }
    }
    tileLayer.on("tileerror", handleTileError);

    const marker = L.marker(HCM_LAT_LNG, { icon: createPinIcon() })
      .addTo(map)
      .bindPopup("TP. Hồ Chí Minh");
    markerRef.current = marker;

    function handleMapClick(event) {
      const { lat, lng } = event.latlng;
      marker.setLatLng([lat, lng]);
      marker
        .bindPopup(`Vị trí đã chọn<br/>${lat.toFixed(5)}, ${lng.toFixed(5)}`)
        .openPopup();
      callbackRef.current?.({ lat, lng });
      setGeoStatus(null);
    }
    map.on("click", handleMapClick);

    const rafId = requestAnimationFrame(() => map.invalidateSize());
    const resizeTimer = setTimeout(() => map.invalidateSize(), 300);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(resizeTimer);
      tileLayer.off("tileerror", handleTileError);
      map.off("click", handleMapClick);
      marker.remove();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const trimmed = searchText.trim();
    if (trimmed.length < 2) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        setSearching(true);
        setSearchError("");
        const url = `https://photon.komoot.io/api/?q=${encodeURIComponent(
          trimmed,
        )}&limit=5&lat=10.7769&lon=106.7009`;
        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) throw new Error("Không tìm được địa điểm");
        const data = await res.json();
        setResults(data.features || []);
      } catch (err) {
        if (err.name !== "AbortError") {
          setSearchError("Không thể tìm địa điểm lúc này.");
          setResults([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 300);

    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [searchText]);

  function handleSelectPlace(feature) {
    const [lng, lat] = feature.geometry.coordinates;
    const label = formatPlaceLabel(feature.properties || {});
    if (mapRef.current && markerRef.current) {
      mapRef.current.setView([lat, lng], 15, { animate: true });
      markerRef.current.setLatLng([lat, lng]);
      markerRef.current.bindPopup(label).openPopup();
    }
    callbackRef.current?.({ lat, lng });
    setSearchText("");
    setResults([]);
    setSearchError("");
    setGeoStatus(null);
  }

  function handleLocateMe() {
    triggerLocateMe({
      setLocating,
      setGeoStatus,
      onLocated: (coords) => {
        const { latitude: lat, longitude: lng } = coords;
        const accuracy = Math.round(coords.accuracy || 0);
        if (mapRef.current && markerRef.current) {
          mapRef.current.setView(
            [lat, lng],
            coords.accuracy && coords.accuracy > 500 ? 14 : 16,
            { animate: true },
          );
          markerRef.current.setLatLng([lat, lng]);
          markerRef.current
            .bindPopup(`Vị trí hiện tại (sai số ~${accuracy} m)`)
            .openPopup();
        }
        callbackRef.current?.({ lat, lng });
      },
    });
  }

  function handleCenterHcm() {
    if (mapRef.current && markerRef.current) {
      mapRef.current.setView(HCM_LAT_LNG, 12, { animate: true });
      markerRef.current.setLatLng(HCM_LAT_LNG);
      markerRef.current.bindPopup("TP. Hồ Chí Minh").openPopup();
    }
    callbackRef.current?.({ lat: HCM_LAT_LNG[0], lng: HCM_LAT_LNG[1] });
    setGeoStatus(null);
  }

  const showDropdown = searchText.trim().length >= 2;

  return (
    <div className="mini-map-wrapper">
      <div className="map-search-wrap">
        <div className="map-search-controls">
          <div className="map-search-input-row">
            <input
              type="text"
              className="map-search-input"
              placeholder="🔍 Tìm địa điểm (vd: Chợ Bến Thành, Quận 1)..."
              aria-label="Tìm địa điểm trên bản đồ"
              value={searchText}
              onChange={(e) => {
                const next = e.target.value;
                setSearchText(next);
                if (next.trim().length < 2) {
                  setResults([]);
                  setSearchError("");
                  setSearching(false);
                }
              }}
            />
            {searchText && (
              <button
                type="button"
                className="map-search-clear"
                onClick={() => {
                  setSearchText("");
                  setResults([]);
                  setSearchError("");
                  setSearching(false);
                }}
                aria-label="Xóa tìm kiếm địa điểm"
              >
                ✕
              </button>
            )}
          </div>

          <button
            type="button"
            className="btn-locate-me"
            onClick={handleLocateMe}
            disabled={locating}
            title="Lấy vị trí hiện tại của bạn"
          >
            {locating ? "⏳ Đang định vị..." : "📍 Định vị"}
          </button>

          <button
            type="button"
            className="btn-reset-map"
            onClick={handleCenterHcm}
            title="Về trung tâm TP.HCM"
          >
            🎯 TP.HCM
          </button>
        </div>

        {showDropdown && searching && (
          <div className="map-search-status">⏳ Đang tìm địa điểm...</div>
        )}

        {showDropdown && searchError && (
          <div className="map-search-error" role="alert">
            <span>{searchError}</span>
          </div>
        )}

        {showDropdown && results.length > 0 && (
          <ul className="map-suggestions-list" role="listbox">
            {results.map((feature, idx) => {
              const label = formatPlaceLabel(feature.properties || {});
              return (
                <li key={`${feature.properties?.osm_id || idx}-${idx}`}>
                  <button
                    type="button"
                    className="map-suggestion-item"
                    onClick={() => handleSelectPlace(feature)}
                  >
                    📍 {label}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <MapGeoBanner status={geoStatus} />

      <div
        ref={containerRef}
        className="map-container"
        aria-label="Mini map chọn vị trí"
      />
    </div>
  );
}

// Thành phần bản đồ chính: ưu tiên Mapbox GL JS khi có VITE_MAPBOX_TOKEN, tự dùng Esri nếu thiếu/lỗi token
function MapView({ onLocationChange, isDark = false }) {
  const [mapboxFailed, setMapboxFailed] = useState(false);

  const rawToken = import.meta.env.VITE_MAPBOX_TOKEN?.trim() || "";
  const hasValidToken =
    rawToken.startsWith("pk.") &&
    rawToken.length > 20 &&
    !rawToken.includes("DAN_TOKEN");

  if (hasValidToken && !mapboxFailed) {
    return (
      <MapboxCanvas
        token={rawToken}
        isDark={isDark}
        onLocationChange={onLocationChange}
        onMapError={() => setMapboxFailed(true)}
      />
    );
  }

  return <FallbackEsriMap onLocationChange={onLocationChange} />;
}

export default MapView;
