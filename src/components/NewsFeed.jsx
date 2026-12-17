import { useEffect, useState } from "react";
import PostCard from "./PostCard";

// Khu vực Bảng tin: gồm form nhập bài viết mới ở trên và danh sách PostCard bên dưới
function NewsFeed({
  posts,
  profile,
  searchQuery = "",
  highlightedPostId = null,
  onClearSearch,
  onReact,
  onAddPost,
  onAddComment,
  onShare,
}) {
  // State nội bộ cho ô nhập bài mới (content) và chủ đề được chọn (tag)
  const [content, setContent] = useState("");
  const [tag, setTag] = useState("Chia sẻ");

  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  const firstName = profile.name.trim().split(" ").pop();

  // Luồng xử lý khi đăng bài mới:
  // 1. Chặn reload trang mặc định của form
  // 2. Cắt khoảng trắng; nếu rỗng thì bỏ qua
  // 3. Gửi dữ liệu lên App.jsx qua onAddPost(trimmed, tag) để thêm vào đầu danh sách
  // 4. Xóa trắng ô nhập sau khi đăng
  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    onAddPost(trimmed, tag);
    setContent("");
  }

  return (
    <section className="feed">
      <form className="create-post-card" onSubmit={handleSubmit}>
        <div className="create-post-top">
          <img
            className="mini-avatar"
            src={profile.avatar}
            alt={profile.name}
          />
          <input
            type="text"
            className="create-post-input"
            placeholder={`Viết ghi chú mới cùng ${firstName}...`}
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <div className="create-post-bottom">
          <select
            className="tag-select"
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            aria-label="Chọn chủ đề"
          >
            <option value="Chia sẻ">💬 #Chia sẻ</option>
            <option value="Học tập">📚 #Học tập</option>
            <option value="React">⚛️ #React</option>
            <option value="Cuộc sống">✨ #Cuộc sống</option>
          </select>

          <button
            type="submit"
            className="btn-publish"
            disabled={!content.trim()}
          >
            Đăng bài
          </button>
        </div>
      </form>

      {posts.length > 0 ? (
        posts.map((post, index) => (
          <PostCard
            key={post.id}
            post={post}
            index={index}
            searchQuery={searchQuery}
            isHighlighted={highlightedPostId === post.id}
            onReact={onReact}
            onAddComment={onAddComment}
            onShare={onShare}
          />
        ))
      ) : (
        <div className="feed-hidden-box feed-empty-box">
          <p>
            Không tìm thấy bài viết nào khớp với{" "}
            <strong>“{searchQuery.trim()}”</strong>.
          </p>
          {onClearSearch && (
            <button
              type="button"
              className="btn-toggle-feed"
              onClick={onClearSearch}
            >
              Xóa tìm kiếm
            </button>
          )}
        </div>
      )}
    </section>
  );
}

export default NewsFeed;
