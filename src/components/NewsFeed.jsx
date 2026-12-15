import { useEffect, useState } from "react";
import PostCard from "./PostCard";

function NewsFeed({
  posts,
  profile,
  onReact,
  onAddPost,
  onAddComment,
  onShare,
}) {
  const [content, setContent] = useState("");
  const [tag, setTag] = useState("Chia sẻ");

  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  const firstName = profile.name.trim().split(" ").pop();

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
            placeholder={`${firstName} ơi, bạn đang nghĩ gì thế?`}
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

          <button type="submit" disabled={!content.trim()}>
            Đăng bài
          </button>
        </div>
      </form>

      {posts.map((post, index) => (
        <PostCard
          key={post.id}
          post={post}
          index={index}
          onReact={onReact}
          onAddComment={onAddComment}
          onShare={onShare}
        />
      ))}
    </section>
  );
}

export default NewsFeed;
