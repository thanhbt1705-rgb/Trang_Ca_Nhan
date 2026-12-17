import { useEffect, useRef, useState } from "react";
import HighlightText from "./HighlightText";
import { matchesPost, normalizeText } from "../utils/search";

const sampleNotifications = [
  {
    id: 1,
    text: "Nguyễn Minh Anh đã bình luận về bài viết của bạn.",
    time: "2 phút trước",
  },
  {
    id: 2,
    text: "Phạm Thu Hà đã bày tỏ cảm xúc ❤️ với bài viết của bạn.",
    time: "15 phút trước",
  },
  {
    id: 3,
    text: "Trần Quốc Bảo đã bắt đầu theo dõi bạn.",
    time: "1 giờ trước",
  },
];

const QUICK_TAGS = ["React", "Học tập", "Chia sẻ", "Cuộc sống"];

function getInitials(name) {
  const parts = String(name ?? "").trim().split(" ");
  return parts[parts.length - 1]?.[0]?.toUpperCase() || "U";
}

// Thanh điều hướng trên cùng: chứa logo thương hiệu, nút tìm kiếm (dạng popup), thông báo và đổi sáng/tối
function Header({
  isDark,
  onToggleDark,
  posts = [],
  searchQuery = "",
  onSearchChange,
  onSearchSubmit,
  onSelectPost,
}) {
  // activeMenu quản lý popup đang mở ("search" | "notif" | null) để không bị mở chồng nhau
  const [activeMenu, setActiveMenu] = useState(null);
  // draftQuery lưu chuỗi người dùng đang gõ trong ô tìm kiếm trước khi bấm nút "Tìm"
  const [draftQuery, setDraftQuery] = useState(searchQuery);
  const [unreadCount, setUnreadCount] = useState(sampleNotifications.length);
  const actionsRef = useRef(null);
  const searchInputRef = useRef(null);

  const showSearch = activeMenu === "search";
  const showNotif = activeMenu === "notif";

  // Tự động đưa con trỏ vào ô nhập ngay khi vừa mở popup tìm kiếm
  useEffect(() => {
    if (showSearch) {
      searchInputRef.current?.focus();
    }
  }, [showSearch]);

  // Đóng popup tìm kiếm / thông báo khi click ra vùng ngoài hoặc nhấn phím Esc
  useEffect(() => {
    if (!activeMenu) return;

    function handleClickOutside(e) {
      if (actionsRef.current && !actionsRef.current.contains(e.target)) {
        setActiveMenu(null);
      }
    }

    function handleEscape(e) {
      if (e.key === "Escape") {
        setActiveMenu(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [activeMenu]);

  // Bật/tắt popup tìm kiếm; khi mở sẽ đồng bộ lại draftQuery từ searchQuery hiện tại
  function handleToggleSearch() {
    setActiveMenu((prev) => {
      if (prev === "search") return null;
      setDraftQuery(searchQuery);
      return "search";
    });
  }

  // Bật/tắt popup thông báo và reset số thông báo chưa đọc về 0
  function handleToggleNotif() {
    setActiveMenu((prev) => (prev === "notif" ? null : "notif"));
    setUnreadCount(0);
  }

  // Lọc gợi ý trực tiếp trong popup ngay khi người dùng gõ vào draftQuery
  const trimmedDraft = draftQuery.trim();
  const hasDraft = trimmedDraft.length > 0;
  const hasActiveFilter = searchQuery.trim().length > 0;

  const matchingPosts = hasDraft
    ? posts.filter((post) => matchesPost(post, trimmedDraft))
    : [];

  // Tạo danh sách tác giả & chủ đề gợi ý khớp với các ký tự đang gõ
  const uniqueAuthors = Array.from(new Set(posts.map((p) => p.author)));
  const uniqueTags = Array.from(
    new Set([...QUICK_TAGS, ...posts.map((p) => p.tag).filter(Boolean)]),
  );
  const cleanNormQuery = normalizeText(trimmedDraft).replace(/^#+/, "");
  const matchingAuthors =
    hasDraft && cleanNormQuery
      ? uniqueAuthors.filter((author) =>
          normalizeText(author).includes(cleanNormQuery),
        )
      : [];
  const matchingTags =
    hasDraft && cleanNormQuery
      ? uniqueTags.filter((tag) => normalizeText(tag).includes(cleanNormQuery))
      : [];

  // Khi bấm nút "Tìm" hoặc nhấn Enter: đóng popup và gửi từ khóa lên App.jsx để lọc bảng tin
  function handleSearchFormSubmit(e) {
    e.preventDefault();
    if (!hasDraft) return;
    setActiveMenu(null);
    if (onSearchSubmit) {
      onSearchSubmit(trimmedDraft);
    } else {
      onSearchChange?.(trimmedDraft);
    }
  }

  // Nút xóa (✕): xóa trắng draftQuery và hủy luôn bộ lọc trên bảng tin nếu đang lọc
  function handleClearDraft() {
    setDraftQuery("");
    if (hasActiveFilter) {
      onSearchChange?.("");
    }
    searchInputRef.current?.focus();
  }

  // Khi bấm vào thẻ #tag hoặc tác giả gợi ý: áp dụng ngay làm từ khóa tìm kiếm
  function handlePickSuggestion(value) {
    setDraftQuery(value);
    setActiveMenu(null);
    if (onSearchSubmit) {
      onSearchSubmit(value);
    } else {
      onSearchChange?.(value);
    }
  }

  // Khi bấm vào 1 bài viết gợi ý: giữ từ khóa để tô sáng, đóng popup và cuộn tới bài viết đó
  function handlePickPost(post) {
    onSearchChange?.(trimmedDraft);
    setActiveMenu(null);
    onSelectPost?.(post);
  }

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="brand-mark" aria-hidden="true">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="3"
                y="5"
                width="18"
                height="14"
                rx="3"
                stroke="currentColor"
                strokeWidth="2.1"
              />
              <path
                d="M4.5 7L12 13L19.5 7"
                stroke="#FCD34D"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <h1 className="brand-title">
              Letters Social
              <span className="brand-pill">Mini</span>
            </h1>
            <p className="brand-subtitle">Bảng tin lớp Ứng dụng Web</p>
          </div>
        </div>

        <div className="header-actions" ref={actionsRef}>
          <button
            type="button"
            className={
              showSearch || hasActiveFilter ? "icon-btn is-active" : "icon-btn"
            }
            onClick={handleToggleSearch}
            title="Tìm kiếm"
            aria-label="Tìm kiếm"
            aria-expanded={showSearch}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="11"
                cy="11"
                r="7"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <path
                d="M20 20L16.5 16.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
            {hasActiveFilter && (
              <span className="search-active-dot" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className={showNotif ? "icon-btn is-active" : "icon-btn"}
            onClick={handleToggleNotif}
            title="Thông báo"
            aria-label="Thông báo"
            aria-expanded={showNotif}
          >
            🔔
            {unreadCount > 0 && (
              <span className="notif-badge">{unreadCount}</span>
            )}
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={onToggleDark}
            title={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
            aria-label="Đổi giao diện sáng tối"
          >
            {isDark ? "☀️" : "🌙"}
          </button>

          {showSearch && (
            <div
              className="search-dropdown"
              role="region"
              aria-label="Tìm kiếm bài viết"
            >
              <div className="dropdown-head">
                <h4>Tìm kiếm</h4>
                <span className="dropdown-hint">
                  {hasDraft
                    ? `${matchingPosts.length} kết quả`
                    : "Gõ ký tự rồi bấm Tìm"}
                </span>
              </div>

              <form
                className="header-search-form"
                onSubmit={handleSearchFormSubmit}
              >
                <div className="header-search-box">
                  <svg
                    className="search-icon"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                      stroke="currentColor"
                      strokeWidth="2.2"
                    />
                    <path
                      d="M20 20L16.5 16.5"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                  <input
                    ref={searchInputRef}
                    type="search"
                    className="header-search-input"
                    placeholder="Gõ tên, nội dung hoặc #tag..."
                    aria-label="Từ khóa tìm kiếm"
                    value={draftQuery}
                    onChange={(e) => setDraftQuery(e.target.value)}
                  />
                  {draftQuery && (
                    <button
                      type="button"
                      className="search-clear-btn"
                      onClick={handleClearDraft}
                      aria-label="Xóa tìm kiếm"
                      title="Xóa tìm kiếm"
                    >
                      ✕
                    </button>
                  )}
                </div>

                <button
                  type="submit"
                  className={
                    hasDraft
                      ? "search-submit-btn is-colored"
                      : "search-submit-btn"
                  }
                  disabled={!hasDraft}
                >
                  Tìm
                </button>
              </form>

              {!hasDraft ? (
                <div className="search-section-block">
                  <span className="search-section-label">Chủ đề gợi ý</span>
                  <div className="search-quick-tags">
                    {QUICK_TAGS.map((tag) => {
                      const tagToken = `#${tag}`;
                      return (
                        <button
                          key={tag}
                          type="button"
                          className="quick-tag-chip"
                          onClick={() => handlePickSuggestion(tagToken)}
                        >
                          {tagToken}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="search-live-body">
                  {(matchingAuthors.length > 0 || matchingTags.length > 0) && (
                    <div className="search-section-block">
                      <span className="search-section-label">Gợi ý nhanh</span>
                      <div className="search-quick-tags">
                        {matchingTags.slice(0, 4).map((tag) => (
                          <button
                            key={`tag-${tag}`}
                            type="button"
                            className="quick-tag-chip"
                            onClick={() => handlePickSuggestion(`#${tag}`)}
                          >
                            #<HighlightText text={tag} query={trimmedDraft} />
                          </button>
                        ))}
                        {matchingAuthors.slice(0, 4).map((author) => (
                          <button
                            key={author}
                            type="button"
                            className="quick-tag-chip"
                            onClick={() => handlePickSuggestion(author)}
                          >
                            👤 <HighlightText text={author} query={trimmedDraft} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="search-section-block">
                    <span className="search-section-label">
                      Bài viết phù hợp
                    </span>

                    {matchingPosts.length > 0 ? (
                      <div className="search-results-list">
                        {matchingPosts.slice(0, 6).map((post) => {
                          const contentHasMatch = normalizeText(
                            post.content,
                          ).includes(normalizeText(trimmedDraft));
                          const matchedComment = !contentHasMatch
                            ? (post.comments || []).find(
                                (c) =>
                                  normalizeText(c.text).includes(
                                    normalizeText(trimmedDraft),
                                  ) ||
                                  normalizeText(c.author).includes(
                                    normalizeText(trimmedDraft),
                                  ),
                              )
                            : null;

                          return (
                            <button
                              key={post.id}
                              type="button"
                              className="search-result-item"
                              onClick={() => handlePickPost(post)}
                            >
                              {post.avatar ? (
                                <img
                                  className="search-result-avatar"
                                  src={post.avatar}
                                  alt=""
                                />
                              ) : (
                                <span
                                  className="comment-avatar-badge"
                                  aria-hidden="true"
                                >
                                  {getInitials(post.author)}
                                </span>
                              )}
                              <div className="search-result-content">
                                <div className="search-result-top">
                                  <span className="search-result-author">
                                    <HighlightText
                                      text={post.author}
                                      query={trimmedDraft}
                                    />
                                  </span>
                                  {post.tag && (
                                    <span className="search-result-tag">
                                      #
                                      <HighlightText
                                        text={post.tag}
                                        query={trimmedDraft}
                                      />
                                    </span>
                                  )}
                                </div>
                                <div className="search-result-snippet">
                                  {matchedComment ? (
                                    <>
                                      💬{" "}
                                      <HighlightText
                                        text={`${matchedComment.author}: ${matchedComment.text}`}
                                        query={trimmedDraft}
                                      />
                                    </>
                                  ) : (
                                    <HighlightText
                                      text={post.content}
                                      query={trimmedDraft}
                                    />
                                  )}
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="search-no-results">
                        Không tìm thấy bài viết nào cho “{trimmedDraft}”.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {showNotif && (
            <div
              className="notif-dropdown"
              role="region"
              aria-label="Danh sách thông báo"
            >
              <h4>Thông báo</h4>
              {sampleNotifications.map((item) => (
                <div key={item.id} className="notif-item">
                  <span>{item.text}</span>
                  <span className="notif-time">{item.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
