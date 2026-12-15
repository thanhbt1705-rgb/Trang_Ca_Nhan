import { useEffect, useState } from "react";
import Header from "./components/Header";
import ProfileHeader from "./components/ProfileHeader";
import NewsFeed from "./components/NewsFeed";
import AboutSection from "./components/AboutSection";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { profileData } from "./data/profile";

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [activeTab, setActiveTab] = useState("posts");
  const [showFeed, setShowFeed] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [toast, setToast] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const totalLikes = posts.reduce((sum, post) => sum + post.likes, 0);

  function showToast(message) {
    setToast({ id: Date.now(), message });
  }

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

  function handleShare(post) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast(`🔗 Đã sao chép liên kết bài viết của ${post.author}!`);
  }

  function handleToggleFollow() {
    const next = !isFollowing;
    setIsFollowing(next);
    showToast(
      next
        ? `🎉 Bạn đang theo dõi ${profileData.name}!`
        : `Đã hủy theo dõi ${profileData.name}.`,
    );
  }

  useEffect(() => {
    document.title =
      activeTab === "posts"
        ? `Letters Social - ${posts.length} bài viết`
        : "Letters Social - Giới thiệu";
  }, [activeTab, posts.length]);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "dark" : "light",
    );
  }, [isDark]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function onScroll() {
      setShowScrollTop(window.scrollY > 240);
    }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <Header
        isDark={isDark}
        onToggleDark={() => setIsDark((prev) => !prev)}
      />

      <main className="page">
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

        {activeTab === "posts" && (
          <>
            <div className="feed-toolbar">
              <h2 className="feed-title">
                Bảng tin ({posts.length} bài viết)
              </h2>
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

            {showFeed ? (
              <NewsFeed
                posts={posts}
                profile={profileData}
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
      </main>

      <Footer />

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
