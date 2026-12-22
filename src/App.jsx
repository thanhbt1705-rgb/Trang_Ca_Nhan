import { useEffect, useState } from "react";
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
import { matchesPost } from "./utils/search";

// Component gốc điều phối toàn bộ state và truyền dữ liệu/hàm xử lý xuống các component con
function App() {
  // Danh sách bài viết hiện tại (khởi tạo từ initialPosts)
  const [posts, setPosts] = useState(initialPosts);
  // Tab đang xem: "posts" (Bảng tin) hoặc "about" (Giới thiệu)
  const [activeTab, setActiveTab] = useState("posts");
  // Trạng thái hiện hoặc ẩn bảng tin
  const [showFeed, setShowFeed] = useState(true);
  // Trạng thái ẩn/hiện biểu mẫu đăng bài viết mới (Bài 2)
  const [showForm, setShowForm] = useState(false);
  // Chủ đề đang lọc trên bảng tin (Bài 4)
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  // Chỉ hiển thị các bài đã thích (Bài 5C)
  const [likedOnly, setLikedOnly] = useState(false);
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

  // Tính tổng lượt thích và danh sách bài đã lọc kết hợp chủ đề, bài đã thích và tìm kiếm
  const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0);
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

  // Hiển thị thông báo toast (id dùng Date.now() để reset animation mỗi lần gọi)
  function showToast(message) {
    setToast({ id: Date.now(), message });
  }

  // Đưa toàn bộ bộ lọc về mặc định (Bài tập nâng cao)
  function handleResetFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearchQuery("");
  }

  // Luồng xử lý khi người dùng xác nhận tìm kiếm (bấm nút Tìm / Enter / chọn thẻ gợi ý)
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

  // Khi bấm trực tiếp vào 1 bài viết gợi ý trong popup tìm kiếm: mở bảng tin, làm nổi bật và cuộn tới bài đó
  function handleSelectPost(post) {
    if (activeTab !== "posts") setActiveTab("posts");
    if (!showFeed) setShowFeed(true);
    setHighlightedPostId(post.id);

    setTimeout(() => {
      const targetEl = document.getElementById(`post-${post.id}`);
      targetEl?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

  // Toggle trạng thái Like (tăng 1 khi thích, giảm 1 khi bỏ thích) theo Bài 5A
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

  // Chọn biểu tượng cảm xúc cụ thể từ thanh popup nổi (giữ logic toggle liked khi bấm lại cùng icon)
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

  // Tạo bài viết mới từ CreatePostForm và chèn lên đầu danh sách posts
  function handleAddPost(content, topic) {
    const newPost = {
      id: Date.now(),
      author: profileData.name,
      avatar: profileData.avatar,
      time: "Vừa xong",
      topic,
      tag: topic,
      content,
      likes: 0,
      liked: false,
      reaction: null,
      comments: [],
    };
    setPosts((prev) => [newPost, ...prev]);
    showToast("✅ Đã đăng bài viết mới!");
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

  // Đảo trạng thái Theo dõi / Đang theo dõi và thông báo cho người dùng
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
        ? `Letters Social - ${posts.length} bài viết`
        : "Letters Social - Giới thiệu";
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
                    onClick={() => setShowForm((v) => !v)}
                  >
                    {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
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
                <CreatePostForm
                  profile={profileData}
                  onAddPost={handleAddPost}
                />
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
