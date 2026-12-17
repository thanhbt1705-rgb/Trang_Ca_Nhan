import { useEffect, useState } from "react";
import Header from "./components/Header";
import ProfileHeader from "./components/ProfileHeader";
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

  // Tính tổng lượt thích của tất cả bài viết và lọc danh sách bài theo searchQuery
  const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0);
  const trimmedQuery = searchQuery.trim();
  const filteredPosts = trimmedQuery
    ? posts.filter((post) => matchesPost(post, trimmedQuery))
    : posts;

  // Hiển thị thông báo toast (id dùng Date.now() để reset animation mỗi lần gọi)
  function showToast(message) {
    setToast({ id: Date.now(), message });
  }

  // Luồng xử lý khi người dùng xác nhận tìm kiếm (bấm nút Tìm / Enter / chọn thẻ gợi ý):
  // 1. Lưu từ khóa vào searchQuery để filteredPosts lọc lại bảng tin
  // 2. Tự động chuyển về tab "posts" và mở bảng tin nếu đang ẩn
  // 3. Hiện toast thông báo số kết quả và cuộn mượt tới đầu bảng tin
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

  // Cập nhật cảm xúc và tăng lượt thích cho bài viết có id tương ứng
  function handleReact(id, reactionType = "like") {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;

        const usedReactions = post.usedReactions || [];
        const nextUsedReactions = usedReactions.includes(reactionType)
          ? usedReactions
          : [...usedReactions, reactionType];

        return {
          ...post,
          isLiked: true,
          reaction: reactionType,
          usedReactions: nextUsedReactions,
          likes: post.likes + 1,
        };
      }),
    );
  }

  // Tạo bài viết mới từ NewsFeed và chèn lên đầu danh sách posts
  function handleAddPost(content, tag) {
    const newPost = {
      id: Date.now(),
      author: profileData.name,
      avatar: profileData.avatar,
      time: "Vừa xong",
      tag,
      content,
      likes: 0,
      isLiked: false,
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
                  {trimmedQuery
                    ? `Kết quả tìm kiếm (${filteredPosts.length}/${posts.length} bài viết)`
                    : `Bảng tin (${posts.length} bài viết)`}
                </h2>
                <div className="feed-toolbar-actions">
                  {trimmedQuery && (
                    <button
                      type="button"
                      className="btn-toggle-feed"
                      onClick={() => setSearchQuery("")}
                    >
                      ✕ Bỏ lọc
                    </button>
                  )}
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

              {showFeed ? (
                <NewsFeed
                  posts={filteredPosts}
                  profile={profileData}
                  searchQuery={searchQuery}
                  highlightedPostId={highlightedPostId}
                  onClearSearch={() => setSearchQuery("")}
                  onReact={handleReact}
                  onAddPost={handleAddPost}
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
