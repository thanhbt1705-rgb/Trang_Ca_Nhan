import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import ProfileHeader from "./components/ProfileHeader";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import AboutSection from "./components/AboutSection";
import ChatBubble from "./components/ChatBubble";
import SkyBackdrop from "./components/SkyBackdrop";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { profileData } from "./data/profile";
import { getPosts, sendPost } from "./services/postService";
import { matchesPost } from "./utils/search";

// Component gốc điều phối toàn bộ state và kết nối REST API cho bảng tin
function App() {
  // Danh sách bài viết hiện tại (khởi tạo từ initialPosts, sau đó tải bổ sung từ API)
  const [posts, setPosts] = useState(initialPosts);
  // Tab đang xem: "posts" (Bảng tin) hoặc "about" (Giới thiệu)
  const [activeTab, setActiveTab] = useState("posts");
  // Trạng thái hiện hoặc ẩn bảng tin
  const [showFeed, setShowFeed] = useState(true);
  // Trạng thái ẩn/hiện biểu mẫu đăng bài viết mới
  const [showForm, setShowForm] = useState(false);
  // Chủ đề đang lọc trên bảng tin
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  // Chỉ hiển thị các bài đã thích
  const [likedOnly, setLikedOnly] = useState(false);
  // Trạng thái tải dữ liệu API lần đầu & tải lại riêng (Buổi 8)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloading, setReloading] = useState(false);
  // Trạng thái gửi bài viết mới qua POST API
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  // Từ khóa tìm kiếm đã xác nhận để lọc bài viết trên bảng tin
  const [searchQuery, setSearchQuery] = useState("");
  // ID bài viết vừa chọn từ gợi ý tìm kiếm để làm nổi bật viền tạm thời
  const [highlightedPostId, setHighlightedPostId] = useState(null);
  // Trạng thái đang theo dõi hay chưa
  const [isFollowing, setIsFollowing] = useState(false);
  // Chế độ giao diện: false = sáng (ban ngày), true = tối (ban đêm)
  const [isDark, setIsDark] = useState(false);
  // Thông báo nổi ngắn ở góc dưới trái
  const [toast, setToast] = useState(null);
  // Hiện nút cuộn lên đầu trang khi cuộn xuống > 240px
  const [showScrollTop, setShowScrollTop] = useState(false);

  const reloadControllerRef = useRef(null);

  // Tính tổng lượt thích, số bài API / cục bộ và danh sách bài đã lọc
  const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0);
  const apiPostCount = posts.filter((post) =>
    String(post.id).startsWith("api-"),
  ).length;
  const localPostCount = posts.length - apiPostCount;

  const trimmedQuery = searchQuery.trim();
  const filteredPosts = posts.filter((post) => {
    const matchTopic =
      selectedTopic === "Tất cả" || post.topic === selectedTopic;
    const matchLiked = !likedOnly || post.liked;
    const matchSearch = !trimmedQuery || matchesPost(post, trimmedQuery);
    return matchTopic && matchLiked && matchSearch;
  });

  const hasActiveFilters =
    selectedTopic !== "Tất cả" || likedOnly || Boolean(trimmedQuery);

  // Hiển thị thông báo toast
  function showToast(message) {
    setToast({ id: Date.now(), message });
  }

  // Đưa toàn bộ bộ lọc về mặc định
  function handleResetFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearchQuery("");
  }

  // Tải danh sách bài viết từ JSONPlaceholder khi khởi động (kèm AbortController cleanup)
  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts((current) => {
          const localPosts = current.filter(
            (post) => !String(post.id).startsWith("api-"),
          );
          return [...localPosts, ...apiPosts];
        });
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();
    return () => controller.abort();
  }, []);

  // Dọn AbortController của nút tải lại nếu component unmount
  useEffect(() => {
    return () => reloadControllerRef.current?.abort();
  }, []);

  // Nút "Tải lại từ API" có trạng thái loading riêng và tránh trùng id bài API
  async function handleReloadFromApi() {
    if (loading || reloading) return;
    reloadControllerRef.current?.abort();
    const controller = new AbortController();
    reloadControllerRef.current = controller;

    try {
      setReloading(true);
      setError("");
      const apiPosts = await getPosts(controller.signal);
      setPosts((current) => {
        const existingApiById = new Map(
          current
            .filter((post) => String(post.id).startsWith("api-"))
            .map((post) => [post.id, post]),
        );
        const localPosts = current.filter(
          (post) => !String(post.id).startsWith("api-"),
        );
        const mergedApiPosts = apiPosts.map((item) => {
          const prev = existingApiById.get(item.id);
          return prev
            ? {
                ...item,
                likes: prev.likes,
                liked: prev.liked,
                reaction: prev.reaction,
                usedReactions: prev.usedReactions,
                comments: prev.comments,
              }
            : item;
        });
        return [...localPosts, ...mergedApiPosts];
      });
      showToast(`🔄 Đã tải lại ${apiPosts.length} bài viết từ API!`);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message);
      }
    } finally {
      if (!controller.signal.aborted) {
        setReloading(false);
      }
    }
  }

  // Luồng xử lý khi người dùng xác nhận tìm kiếm
  function handleSearchSubmit(value) {
    const trimmed = value.trim();
    setSearchQuery(trimmed);
    if (trimmed) {
      if (activeTab !== "posts") setActiveTab("posts");
      if (!showFeed) setShowFeed(true);

      const matches = posts.filter((post) => matchesPost(post, trimmed));
      showToast(
        matches.length > 0
          ? `🔍 Tìm thấy ${matches.length} bài viết phù hợp!`
          : `🔍 Không tìm thấy bài viết nào cho "${trimmed}".`,
      );

      setTimeout(() => {
        const toolbarEl = document.getElementById("feed-toolbar-top");
        toolbarEl?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  }

  // Khi bấm trực tiếp vào 1 bài viết gợi ý trong popup tìm kiếm
  function handleSelectPost(post) {
    if (activeTab !== "posts") setActiveTab("posts");
    if (!showFeed) setShowFeed(true);
    setHighlightedPostId(post.id);

    setTimeout(() => {
      const targetEl = document.getElementById(`post-${post.id}`);
      targetEl?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  // Toggle trạng thái Like (tăng 1 khi thích, giảm 1 khi bỏ thích)
  function handleLike(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              reaction: !post.liked ? post.reaction || "like" : null,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post,
      ),
    );
  }

  // Chọn biểu tượng cảm xúc cụ thể từ thanh popup nổi
  function handleReact(id, reactionType) {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== id) return post;

        if (post.liked && post.reaction === reactionType) {
          return {
            ...post,
            liked: false,
            reaction: null,
            likes: Math.max(0, post.likes - 1),
          };
        }

        const usedReactions = post.usedReactions || [];
        const nextUsedReactions = usedReactions.includes(reactionType)
          ? usedReactions
          : [...usedReactions, reactionType];

        return {
          ...post,
          liked: true,
          reaction: reactionType,
          usedReactions: nextUsedReactions,
          likes: post.liked ? post.likes : post.likes + 1,
        };
      }),
    );
  }

  // Gửi bài viết mới qua POST API và chỉ đóng/reset Form khi gửi thành công
  async function handleAddPost(newPost) {
    try {
      setSending(true);
      setSendError("");
      await sendPost(newPost);
      const localPost = {
        id: `local-${Date.now()}`,
        author: newPost.author || profileData.name,
        avatar: profileData.avatar,
        time: "Vừa xong",
        topic: newPost.topic,
        tag: newPost.topic,
        content: newPost.content,
        likes: 0,
        liked: false,
        reaction: null,
        comments: [],
      };
      setPosts((current) => [localPost, ...current]);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      setSearchQuery("");
      showToast("✅ Đã gửi & đăng bài viết mới!");
      return true;
    } catch (err) {
      setSendError(err.message);
      return false;
    } finally {
      setSending(false);
    }
  }

  // Gắn bình luận mới từ PostCard vào đúng bài viết có postId tương ứng
  function handleAddComment(postId, text) {
    const newComment = {
      id: Date.now(),
      author: profileData.name,
      text,
      time: "Vừa xong",
    };
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post,
      ),
    );
  }

  // Sao chép link trang hiện tại vào clipboard và hiện toast xác nhận
  function handleShare(post) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast(`🔗 Đã sao chép liên kết bài viết của ${post.author}!`);
  }

  // Đảo trạng thái Theo dõi / Đang theo dõi
  function handleToggleFollow() {
    const next = !isFollowing;
    setIsFollowing(next);
    showToast(
      next
        ? `🎉 Bạn đang theo dõi ${profileData.name}!`
        : `Đã hủy theo dõi ${profileData.name}.`,
    );
  }

  // Tự động cập nhật tiêu đề tab trình duyệt theo tab và số lượng bài viết
  useEffect(() => {
    document.title =
      activeTab === "posts"
        ? `Letters Social Mini - ${posts.length} bài viết`
        : "Letters Social Mini - Giới thiệu";
  }, [activeTab, posts.length]);

  // Đồng bộ thuộc tính data-theme lên <html> để CSS chuyển đổi biến màu Sáng / Tối
  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "dark" : "light",
    );
  }, [isDark]);

  // Tự động ẩn toast sau 2.6 giây
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  // Tự động tắt viền nổi bật của bài viết được chọn từ tìm kiếm sau 1.8 giây
  useEffect(() => {
    if (!highlightedPostId) return;
    const timer = setTimeout(() => setHighlightedPostId(null), 1800);
    return () => clearTimeout(timer);
  }, [highlightedPostId]);

  // Lắng nghe sự kiện cuộn trang để ẩn/hiện nút "Lên đầu trang"
  useEffect(() => {
    function onScroll() {
      setShowScrollTop(window.scrollY > 240);
    }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <SkyBackdrop isDark={isDark} />

      <Header
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
        posts={posts}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onSelectPost={handleSelectPost}
      />

      <main className="page-layout">
        <aside className="profile-sidebar">
          <ProfileHeader
            profile={profileData}
            postCount={posts.length}
            totalLikes={totalLikes}
            isFollowing={isFollowing}
            onToggleFollow={handleToggleFollow}
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            onNotify={showToast}
          />
        </aside>

        <div className="content-column">
          {activeTab === "posts" && (
            <>
              <div className="feed-toolbar" id="feed-toolbar-top">
                <h2 className="feed-title">
                  Bảng tin ({posts.length} bài viết)
                </h2>
                <div className="feed-toolbar-actions">
                  <button
                    type="button"
                    className={
                      showForm
                        ? "btn-toggle-feed is-hidden"
                        : "btn-toggle-feed"
                    }
                    onClick={() => {
                      setShowForm((v) => !v);
                      setSendError("");
                    }}
                  >
                    {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
                  </button>
                  <button
                    type="button"
                    className="btn-toggle-feed"
                    onClick={handleReloadFromApi}
                    disabled={loading || reloading}
                  >
                    {reloading ? "⏳ Đang tải lại..." : "🔄 Tải lại từ API"}
                  </button>
                  <button
                    type="button"
                    className={
                      showFeed ? "btn-toggle-feed" : "btn-toggle-feed is-hidden"
                    }
                    onClick={() => setShowFeed((prev) => !prev)}
                  >
                    {showFeed ? "🙈 Ẩn bảng tin" : "👁️ Hiện bảng tin"}
                  </button>
                </div>
              </div>

              {showForm && (
                <div>
                  {sending && (
                    <p
                      className="api-status-banner is-loading"
                      role="status"
                    >
                      📤 Đang gửi bài viết...
                    </p>
                  )}
                  {sendError && (
                    <p className="api-status-banner is-error" role="alert">
                      ⚠️ {sendError}
                    </p>
                  )}
                  <CreatePostForm
                    profile={profileData}
                    onAddPost={handleAddPost}
                    sending={sending}
                  />
                </div>
              )}

              <div className="filter-bar">
                <div className="filter-controls">
                  <div className="filter-topic-group">
                    <label htmlFor="topic-filter">Chủ đề: </label>
                    <select
                      id="topic-filter"
                      value={selectedTopic}
                      onChange={(e) => setSelectedTopic(e.target.value)}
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
                      <span>
                        {localPostCount > 0 ? " · " : ""}API: 0
                      </span>
                    )}
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="btn-clear-filters"
                      onClick={handleResetFilters}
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
                  onLike={handleLike}
                  onReact={handleReact}
                  onAddComment={handleAddComment}
                  onShare={handleShare}
                />
              ) : (
                <div className="feed-hidden-box">
                  Bảng tin đang ẩn. Nhấn <strong>Hiện bảng tin</strong> để xem
                  lại bài viết.
                </div>
              )}
            </>
          )}
          {activeTab === "about" && <AboutSection profile={profileData} />}
        </div>
      </main>

      <Footer />

      <ChatBubble />

      {toast && (
        <div key={toast.id} className="toast" role="status">
          {toast.message}
        </div>
      )}

      {showScrollTop && (
        <button
          type="button"
          className="scroll-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          title="Lên đầu trang"
          aria-label="Lên đầu trang"
        >
          ↑
        </button>
      )}
    </>
  );
}

export default App;
