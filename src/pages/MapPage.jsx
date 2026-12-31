import MapView from "../components/MapView";

// Trang bản đồ (/map): dùng MapView (Mapbox + định vị / Esri dự phòng) để ghim tọa độ cho bài đăng
function MapPage({
  selectedLocation,
  onChooseLocation,
  onUseLocationForPost,
  isDark,
}) {
  return (
    <section className="map-panel">
      <h2 className="map-panel-title">Bản đồ cộng đồng</h2>
      <MapView onLocationChange={onChooseLocation} isDark={isDark} />
      {selectedLocation ? (
        <div className="map-location-info">
          <p>
            Đã chọn: {selectedLocation.lat.toFixed(5)},{" "}
            {selectedLocation.lng.toFixed(5)}
          </p>
          <button
            type="button"
            className="btn-use-location"
            onClick={onUseLocationForPost}
          >
            📍 Sử dụng vị trí này cho bài đăng
          </button>
        </div>
      ) : (
        <p className="map-location-hint">
          Nhấn bản đồ hoặc tìm địa điểm để chọn vị trí.
        </p>
      )}
    </section>
  );
}

export default MapPage;
