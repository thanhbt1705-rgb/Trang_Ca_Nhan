import { useEffect } from "react";
import PostCard from "./PostCard";

// Khu vực Bảng tin: hiển thị thông báo rỗng bằng if trước return hoặc danh sách PostCard
function NewsFeed({
  posts,
  searchQuery = "",
  highlightedPostId = null,
  isDark = false,
  onLike,
  onReact,
  onAddComment,
  onShare,
}) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  if (posts.length === 0) {
    return (
      <p className="empty-feed">
        Chưa có bài viết nào. Hãy đăng bài đầu tiên!
      </p>
    );
  }

  return (
    <section className="news-feed">
      {posts.map((post, index) => (
        <PostCard
          key={post.id}
          post={post}
          index={index}
          searchQuery={searchQuery}
          isHighlighted={highlightedPostId === post.id}
          isDark={isDark}
          onLike={onLike}
          onReact={onReact}
          onAddComment={onAddComment}
          onShare={onShare}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
