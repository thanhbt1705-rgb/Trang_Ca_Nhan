import { Link } from "react-router-dom";
import NewsFeed from "../components/NewsFeed";

// Trang chủ (/): hiển thị bảng tin, bộ lọc chủ đề/đã thích và trạng thái GET API (Buổi 10)
function HomePage({
  posts,
  filteredPosts,
  loading,
  reloading,
  error,
  showFeed,
  onToggleFeed,
  onReload,
  topic,
  setTopic,
  likedOnly,
  setLikedOnly,
  searchQuery,
  hasActiveFilters,
  onResetFilters,
  localPostCount,
  apiPostCount,
  highlightedPostId,
  isDark,
  onLike,
  onReact,
  onAddComment,
  onShare,
}) {
  return (
    <section>
      <div className="feed-toolbar" id="feed-toolbar-top">
        <h2 className="feed-title">Bảng tin ({posts.length} bài viết)</h2>
        <div className="feed-toolbar-actions">
          <Link className="btn-toggle-feed nav-cta-link" to="/create">
            ✍️ Tạo bài viết
          </Link>
          <button
            type="button"
            className="btn-toggle-feed"
            onClick={onReload}
            disabled={loading || reloading}
          >
            {reloading ? "⏳ Đang tải lại..." : "🔄 Tải lại từ API"}
          </button>
          <button
            type="button"
            className={
              showFeed ? "btn-toggle-feed" : "btn-toggle-feed is-hidden"
            }
            onClick={onToggleFeed}
          >
            {showFeed ? "🙈 Ẩn bảng tin" : "👁️ Hiện bảng tin"}
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="filter-controls">
          <div className="filter-topic-group">
            <label htmlFor="topic-filter">Chủ đề: </label>
            <select
              id="topic-filter"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            >
              <option>Tất cả</option>
              <option>Học tập</option>
              <option>Công nghệ</option>
              <option>Chia sẻ</option>
            </select>
          </div>

          <label className="liked-filter-label">
            <input
              type="checkbox"
              checked={likedOnly}
              onChange={(e) => setLikedOnly(e.target.checked)}
            />
            Chỉ xem bài đã thích
          </label>
        </div>

        <div className="filter-meta">
          <span className="filter-counter">
            Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
          </span>
          <span className="source-counts">
            {localPostCount > 0 && (
              <span>
                Cục bộ: <strong>{localPostCount}</strong>
              </span>
            )}
            {apiPostCount > 0 ? (
              <span>
                {localPostCount > 0 ? " · " : ""}API:{" "}
                <strong>{apiPostCount}</strong>
              </span>
            ) : (
              <span>{localPostCount > 0 ? " · " : ""}API: 0</span>
            )}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              className="btn-clear-filters"
              onClick={onResetFilters}
            >
              Xóa bộ lọc
            </button>
          )}
        </div>
      </div>

      {loading && (
        <p className="api-status-banner is-loading" role="status">
          ⏳ Đang tải bài viết từ API...
        </p>
      )}
      {reloading && (
        <p className="api-status-banner is-loading" role="status">
          🔄 Đang tải lại bài viết từ API...
        </p>
      )}
      {error && (
        <p className="api-status-banner is-error" role="alert">
          ⚠️ {error}. Đang dùng dữ liệu mẫu.
        </p>
      )}

      {showFeed ? (
        <NewsFeed
          posts={filteredPosts}
          searchQuery={searchQuery}
          highlightedPostId={highlightedPostId}
          isDark={isDark}
          onLike={onLike}
          onReact={onReact}
          onAddComment={onAddComment}
          onShare={onShare}
        />
      ) : (
        <div className="feed-hidden-box">
          Bảng tin đang ẩn. Nhấn <strong>Hiện bảng tin</strong> để xem lại bài
          viết.
        </div>
      )}
    </section>
  );
}

export default HomePage;
