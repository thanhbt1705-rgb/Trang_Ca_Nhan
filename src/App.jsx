import { useEffect, useRef, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import Header from "./components/Header";
import Navigation from "./components/Navigation";
import ProfileHeader from "./components/ProfileHeader";
import NotificationsPanel from "./components/NotificationsPanel";
import FriendsSidebar from "./components/FriendsSidebar";
import FriendProfileModal from "./components/FriendProfileModal";
import ChatBubble from "./components/ChatBubble";
import SkyBackdrop from "./components/SkyBackdrop";
import Footer from "./components/Footer";
import HomePage from "./pages/HomePage";
import CreatePostPage from "./pages/CreatePostPage";
import MapPage from "./pages/MapPage";
import ProfilePage from "./pages/ProfilePage";
import AboutPage from "./pages/AboutPage";
import { initialPosts } from "./data/posts";
import { initialFriends } from "./data/friends";
import { profileData } from "./data/profile";
import { getPosts, sendPost } from "./services/postService";
import { matchesPost } from "./utils/search";

const initialNotifications = [
  {
    id: 1,
    text: "Nguyễn Minh Anh đã bình luận về bài viết của bạn.",
    time: "2 phút trước",
    read: false,
  },
  {
    id: 2,
    text: "Phạm Thu Hà đã bày tỏ cảm xúc ❤️ với bài viết của bạn.",
    time: "15 phút trước",
    read: false,
  },
  {
    id: 3,
    text: "Trần Quốc Bảo đã bắt đầu theo dõi bạn.",
    time: "1 giờ trước",
    read: false,
  },
];

// Component gốc giữ State dùng chung toàn SPA (Buổi 10) và điều phối 5 Route chính
function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // Danh sách bài viết hiện tại (khởi tạo từ initialPosts, sau đó tải bổ sung từ API)
  const [posts, setPosts] = useState(initialPosts);
  // Trạng thái hiện hoặc ẩn bảng tin trên Trang chủ
  const [showFeed, setShowFeed] = useState(true);
  // Chủ đề đang lọc trên bảng tin
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  // Chỉ hiển thị các bài đã thích
  const [likedOnly, setLikedOnly] = useState(false);
  // Tọa độ chọn từ /map và tọa độ gắn vào bài đăng ở /create
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachedLocation, setAttachedLocation] = useState(null);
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
  // Thông báo (cột trái + Header) và hồ sơ bạn bè đang chọn xem (cột phải)
  const [notifications, setNotifications] = useState(initialNotifications);
  const [selectedFriend, setSelectedFriend] = useState(null);
  const [followedFriendIds, setFollowedFriendIds] = useState([]);
  // Chế độ giao diện: false = sáng (ban ngày), true = tối (ban đêm)
  const [isDark, setIsDark] = useState(false);
  // Thông báo nổi ngắn ở góc dưới trái
  const [toast, setToast] = useState(null);
  // Hiện nút cuộn lên đầu trang khi cuộn xuống > 240px
  const [showScrollTop, setShowScrollTop] = useState(false);

  const reloadControllerRef = useRef(null);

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
  const unreadNotifications = notifications.filter((item) => !item.read).length;
  const activeTab = location.pathname === "/about" ? "about" : "posts";

  function pushNotification(text) {
    setNotifications((prev) => [
      { id: Date.now(), text, time: "Vừa xong", read: false },
      ...prev.slice(0, 9),
    ]);
  }

  function handleMarkOneNotificationRead(id) {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item)),
    );
  }

  function handleMarkAllNotificationsRead() {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }

  function handleToggleFriendFollow(friend) {
    const alreadyFollowing = followedFriendIds.includes(friend.id);
    setFollowedFriendIds((prev) =>
      alreadyFollowing
        ? prev.filter((id) => id !== friend.id)
        : [...prev, friend.id],
    );
    showToast(
      alreadyFollowing
        ? `Đã hủy theo dõi ${friend.name}.`
        : `🎉 Bạn đang theo dõi ${friend.name}!`,
    );
    if (!alreadyFollowing) {
      pushNotification(`Bạn đã bắt đầu theo dõi ${friend.name}.`);
    }
  }

  function handleFilterByFriend(friend) {
    setSelectedFriend(null);
    if (location.pathname !== "/") navigate("/");
    if (!showFeed) setShowFeed(true);
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearchQuery(friend.name);
    setTimeout(() => {
      const toolbarEl = document.getElementById("feed-toolbar-top");
      toolbarEl?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function showToast(message) {
    setToast({ id: Date.now(), message });
  }

  function handleResetFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearchQuery("");
  }

  // Gắn vị trí vừa chọn trên /map và điều hướng sang /create để đăng bài kèm tọa độ
  function handleUseLocationForPost() {
    if (!selectedLocation) return;
    setAttachedLocation(selectedLocation);
    navigate("/create");
    showToast("📍 Đã gắn vị trí vào biểu mẫu đăng bài!");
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

  useEffect(() => {
    return () => reloadControllerRef.current?.abort();
  }, []);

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

  function handleSearchSubmit(value) {
    const trimmed = value.trim();
    setSearchQuery(trimmed);
    if (trimmed) {
      if (location.pathname !== "/") navigate("/");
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

  function handleSelectPost(post) {
    if (location.pathname !== "/") navigate("/");
    if (!showFeed) setShowFeed(true);
    setHighlightedPostId(post.id);

    setTimeout(() => {
      const targetEl = document.getElementById(`post-${post.id}`);
      targetEl?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 60);
  }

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

  // Gửi bài viết mới qua POST API và đưa người dùng về Trang chủ (/) khi thành công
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
        ...(attachedLocation ? { location: attachedLocation } : {}),
      };
      setPosts((current) => [localPost, ...current]);
      setAttachedLocation(null);
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      setSearchQuery("");
      pushNotification(`Bạn vừa đăng bài viết mới (#${newPost.topic}).`);
      showToast("✅ Đã gửi & đăng bài viết mới!");
      navigate("/");
      return true;
    } catch (err) {
      setSendError(err.message);
      return false;
    } finally {
      setSending(false);
    }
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

  // Cập nhật tiêu đề tab trình duyệt theo Route hiện tại
  useEffect(() => {
    const titles = {
      "/": `Letters Social Mini - ${posts.length} bài viết`,
      "/create": "Letters Social Mini - Đăng bài mới",
      "/map": "Letters Social Mini - Bản đồ cộng đồng",
      "/profile": "Letters Social Mini - Hồ sơ cá nhân",
      "/about": "Letters Social Mini - Giới thiệu",
    };
    document.title = titles[location.pathname] || "Letters Social Mini";
  }, [location.pathname, posts.length]);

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
    if (!highlightedPostId) return;
    const timer = setTimeout(() => setHighlightedPostId(null), 1800);
    return () => clearTimeout(timer);
  }, [highlightedPostId]);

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
        notifications={notifications}
        unreadCount={unreadNotifications}
        onMarkAllRead={handleMarkAllNotificationsRead}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onSelectPost={handleSelectPost}
      />

      <Navigation />

      <main className="page-layout">
        <aside className="left-sidebar">
          <ProfileHeader
            profile={profileData}
            postCount={posts.length}
            totalLikes={totalLikes}
            isFollowing={isFollowing}
            onToggleFollow={handleToggleFollow}
            activeTab={activeTab}
            onChangeTab={(tab) => navigate(tab === "about" ? "/about" : "/")}
            onNotify={showToast}
          />
          <NotificationsPanel
            notifications={notifications}
            unreadCount={unreadNotifications}
            onMarkOneRead={handleMarkOneNotificationRead}
            onMarkAllRead={handleMarkAllNotificationsRead}
          />
        </aside>

        <div className="content-column">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  posts={posts}
                  filteredPosts={filteredPosts}
                  loading={loading}
                  reloading={reloading}
                  error={error}
                  showFeed={showFeed}
                  onToggleFeed={() => setShowFeed((prev) => !prev)}
                  onReload={handleReloadFromApi}
                  topic={selectedTopic}
                  setTopic={setSelectedTopic}
                  likedOnly={likedOnly}
                  setLikedOnly={setLikedOnly}
                  searchQuery={searchQuery}
                  hasActiveFilters={hasActiveFilters}
                  onResetFilters={handleResetFilters}
                  localPostCount={localPostCount}
                  apiPostCount={apiPostCount}
                  highlightedPostId={highlightedPostId}
                  isDark={isDark}
                  onLike={handleLike}
                  onReact={handleReact}
                  onAddComment={handleAddComment}
                  onShare={handleShare}
                />
              }
            />
            <Route
              path="/create"
              element={
                <CreatePostPage
                  profile={profileData}
                  onAddPost={handleAddPost}
                  sending={sending}
                  sendError={sendError}
                  attachedLocation={attachedLocation}
                  onClearLocation={() => setAttachedLocation(null)}
                />
              }
            />
            <Route
              path="/map"
              element={
                <MapPage
                  selectedLocation={selectedLocation}
                  onChooseLocation={setSelectedLocation}
                  onUseLocationForPost={handleUseLocationForPost}
                  isDark={isDark}
                />
              }
            />
            <Route
              path="/profile"
              element={
                <ProfilePage
                  profile={profileData}
                  postCount={posts.length}
                  totalLikes={totalLikes}
                  isFollowing={isFollowing}
                  onToggleFollow={handleToggleFollow}
                />
              }
            />
            <Route
              path="/about"
              element={<AboutPage profile={profileData} />}
            />
            <Route
              path="*"
              element={
                <section className="page-card not-found-card">
                  <p className="not-found-text">Không tìm thấy trang.</p>
                  <Link to="/" className="btn-secondary-link">
                    ← Quay về Trang chủ
                  </Link>
                </section>
              }
            />
          </Routes>
        </div>

        <aside className="right-sidebar">
          <FriendsSidebar
            friends={initialFriends}
            selectedFriendId={selectedFriend?.id}
            onSelectFriend={setSelectedFriend}
          />
        </aside>
      </main>

      <Footer />

      <ChatBubble />

      <FriendProfileModal
        friend={selectedFriend}
        posts={posts}
        isFollowing={
          selectedFriend
            ? followedFriendIds.includes(selectedFriend.id)
            : false
        }
        onToggleFollow={handleToggleFriendFollow}
        onFilterByFriend={handleFilterByFriend}
        onClose={() => setSelectedFriend(null)}
      />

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
