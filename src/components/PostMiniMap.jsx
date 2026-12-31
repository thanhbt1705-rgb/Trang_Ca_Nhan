import { useEffect, useRef } from "react";
import L from "leaflet";

const ESRI_TILES =
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";
const OSM_FR_TILES =
  "https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png";

function createMiniPinIcon() {
  return L.divIcon({
    className: "custom-leaflet-pin",
    html: `<svg width="24" height="31" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.268 0 0 6.268 0 14c0 10.5 14 22 14 22s14-11.5 14-22C28 6.268 21.732 0 14 0z" fill="#e11d48"/>
      <circle cx="14" cy="14" r="5.5" fill="#ffffff"/>
    </svg>`,
    iconSize: [24, 31],
    iconAnchor: [12, 31],
  });
}

// Mini map thu nhỏ hiển thị trực tiếp bên trong thẻ bài viết có gắn vị trí
function PostMiniMap({ location }) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !location) return;
    if (container._leaflet_id) {
      container._leaflet_id = null;
    }

    const coords = [location.lat, location.lng];

    const map = L.map(container, {
      center: coords,
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
    });

    const tile = L.tileLayer(ESRI_TILES, {
      maxZoom: 18,
    }).addTo(map);

    let errCount = 0;
    let switched = false;
    function onTileError() {
      errCount += 1;
      if (!switched && errCount >= 2) {
        switched = true;
        tile.setUrl(OSM_FR_TILES);
      }
    }
    tile.on("tileerror", onTileError);

    const marker = L.marker(coords, { icon: createMiniPinIcon() }).addTo(map);
    const resizeTimer = setTimeout(() => map.invalidateSize(), 250);

    return () => {
      clearTimeout(resizeTimer);
      tile.off("tileerror", onTileError);
      marker.remove();
      map.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location?.lat, location?.lng]);

  return (
    <div
      ref={containerRef}
      className="post-mini-map"
      aria-label="Bản đồ thu nhỏ của bài viết"
    />
  );
}

export default PostMiniMap;
