import { useEffect, useState } from "react";
import HighlightText from "./HighlightText";
import PostMiniMap from "./PostMiniMap";

// Danh sách 6 loại cảm xúc hỗ trợ trên thanh reaction nổi
const REACTIONS = [
  { type: "like", emoji: "👍", label: "Thích" },
  { type: "love", emoji: "❤️", label: "Yêu thích" },
  { type: "haha", emoji: "😆", label: "Haha" },
  { type: "wow", emoji: "😮", label: "Wow" },
  { type: "sad", emoji: "😢", label: "Buồn" },
  { type: "angry", emoji: "😡", label: "Phẫn nộ" },
];

// Lấy chữ cái đầu của tên để làm avatar dự phòng khi không có ảnh
function getInitials(name) {
  const parts = name.trim().split(" ");
  return parts[parts.length - 1]?.[0]?.toUpperCase() || "U";
}

// Thẻ hiển thị 1 bài viết: thông tin tác giả, xem thêm/thu gọn, cảm xúc, bình luận và chia sẻ
function PostCard({
  post,
  index = 0,
  searchQuery = "",
  isHighlighted = false,
  isDark = false,
  onLike,
  onReact,
  onAddComment,
  onShare,
}) {
  // expanded: mở rộng toàn bộ nội dung bài viết dài (> 120 ký tự)
  // showComments: bật/tắt khung bình luận; commentText: nội dung bình luận đang gõ
  // bursts & burstSeq: quản lý hiệu ứng chữ "+1" bay lên khi thả cảm xúc
  const [expanded, setExpanded] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [bursts, setBursts] = useState([]);
  const [burstSeq, setBurstSeq] = useState(0);

  const isLongPost = post.content.length > 120;

  // Tự động dọn từng hiệu ứng "+1" sau 750ms khi animation kết thúc
  useEffect(() => {
    if (bursts.length === 0) return;
    const timer = setTimeout(() => {
      setBursts((prev) => prev.slice(1));
    }, 750);
    return () => clearTimeout(timer);
  }, [bursts]);

  const activeReaction = REACTIONS.find((item) => item.type === post.reaction);
  const comments = post.comments || [];
  const topicLabel = post.topic || post.tag;

  const summaryEmojis = (
    post.usedReactions && post.usedReactions.length > 0
      ? post.usedReactions
      : ["like"]
  )
    .slice(-3)
    .map((type) => REACTIONS.find((item) => item.type === type)?.emoji || "👍");

  function triggerBurst(label) {
    const nextId = burstSeq + 1;
    setBurstSeq(nextId);
    setBursts((prev) => [...prev.slice(-4), { id: nextId, label }]);
  }

  // Bấm trực tiếp nút Thích: gọi onLike(post.id) để toggle thích / bỏ thích
  function handleMainLike() {
    const willLike = !post.liked;
    onLike(post.id);
    if (willLike) {
      triggerBurst("👍 +1");
    }
  }

  // Chọn 1 cảm xúc cụ thể từ thanh popup nổi
  function handleSelectReaction(item) {
    const willBeLiked = !(post.liked && post.reaction === item.type);
    onReact?.(post.id, item.type);
    if (willBeLiked) {
      triggerBurst(`${item.emoji} +1`);
    }
  }

  // Luồng xử lý khi gửi bình luận
  function handleCommentSubmit(e) {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setCommentText("");
  }

  const reactionBtnClass = post.liked
    ? `action-pill reacted-${activeReaction ? activeReaction.type : "like"}`
    : "action-pill";

  return (
    <article
      id={`post-${post.id}`}
      className={isHighlighted ? "post-card is-highlighted" : "post-card"}
      style={{ animationDelay: `${Math.min(index, 5) * 60}ms` }}
    >
      <div className="post-meta">
        <div className="post-author-group">
          {post.avatar ? (
            <img className="mini-avatar" src={post.avatar} alt={post.author} />
          ) : (
            <div className="comment-avatar-badge">
              {getInitials(post.author)}
            </div>
          )}

          <div>
            <div className="post-author-name">
              <strong>
                <HighlightText text={post.author} query={searchQuery} />
              </strong>
            </div>
            <div className="post-time">{post.time} • Công khai</div>
          </div>
        </div>

        {topicLabel && (
          <span className="post-tag">
            #<HighlightText text={topicLabel} query={searchQuery} />
          </span>
        )}
      </div>

      <p className="post-content">
        <HighlightText
          text={
            expanded || !isLongPost
              ? post.content
              : post.content.slice(0, 120) + "..."
          }
          query={searchQuery}
        />
      </p>

      {isLongPost && (
        <button
          type="button"
          className="btn-read-more"
          onClick={() => setExpanded((v) => !v)}
        >
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      {post.location && (
        <div className="post-location-card">
          <div className="post-location-header">
            <span className="post-location-badge">
              📍 Có vị trí đính kèm ({post.location.lat.toFixed(5)},{" "}
              {post.location.lng.toFixed(5)})
            </span>
            <a
              className="post-location-gmap-link"
              href={`https://www.google.com/maps?q=${post.location.lat},${post.location.lng}`}
              target="_blank"
              rel="noreferrer"
            >
              Mở Google Maps ↗
            </a>
          </div>
          <PostMiniMap location={post.location} isDark={isDark} />
        </div>
      )}

      <div className="post-footer">
        <div className="post-actions-pills">
          <div className="reaction-wrapper">
            <div className="reaction-picker" role="menu" aria-label="Chọn cảm xúc">
              {REACTIONS.map((item) => (
                <button
                  key={item.type}
                  type="button"
                  className="reaction-option"
                  onClick={() => handleSelectReaction(item)}
                  aria-label={item.label}
                >
                  <span className="reaction-tooltip">{item.label}</span>
                  {item.emoji}
                </button>
              ))}
            </div>

            {bursts.map((item) => (
              <span key={item.id} className="burst-emoji" aria-hidden="true">
                {item.label}
              </span>
            ))}

            <button
              type="button"
              className={reactionBtnClass}
              onClick={handleMainLike}
            >
              <span
                key={`${post.liked}-${activeReaction?.type || "default"}-${burstSeq}`}
                className={post.liked ? "pop-icon" : ""}
              >
                {post.liked
                  ? activeReaction && activeReaction.type !== "like"
                    ? activeReaction.emoji
                    : "♥"
                  : "♡"}
              </span>
              <span>
                {post.liked ? "Đã thích" : "Thích"} ({post.likes})
              </span>
            </button>
          </div>

          <button
            type="button"
            className={showComments ? "action-pill is-active" : "action-pill"}
            onClick={() => setShowComments((prev) => !prev)}
          >
            <span>💬</span>
            <span>Bình luận</span>
          </button>

          <button
            type="button"
            className="action-pill"
            onClick={() => onShare(post)}
          >
            <span>↗️</span>
            <span>Chia sẻ</span>
          </button>
        </div>

        <div className="post-summary-metrics">
          <span className="reaction-pill-group">
            {summaryEmojis.map((emoji, idx) => (
              <span key={`${emoji}-${idx}`} className="reaction-pill-icon">
                {emoji}
              </span>
            ))}
          </span>
          <span>
            {post.likes} lượt thích · {comments.length} bình luận
          </span>
        </div>
      </div>

      {showComments && (
        <div className="comments-box">
          {comments.map((comment) => (
            <div key={comment.id} className="comment-item">
              <div className="comment-avatar-badge">
                {getInitials(comment.author)}
              </div>
              <div className="comment-body-card">
                <div className="comment-meta-line">
                  <span className="comment-author">
                    <HighlightText text={comment.author} query={searchQuery} />
                  </span>
                  <span className="comment-time">{comment.time}</span>
                </div>
                <div className="comment-text">
                  <HighlightText text={comment.text} query={searchQuery} />
                </div>
              </div>
            </div>
          ))}

          <form className="comment-form" onSubmit={handleCommentSubmit}>
            <input
              type="text"
              className="comment-input"
              placeholder="Viết bình luận..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <button type="submit" className="comment-submit-btn">
              Gửi
            </button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
