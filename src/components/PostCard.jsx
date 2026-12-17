import { useEffect, useState } from "react";
import HighlightText from "./HighlightText";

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

// Thẻ hiển thị 1 bài viết: thông tin tác giả, nội dung tô sáng tìm kiếm, cảm xúc, bình luận và chia sẻ
function PostCard({
  post,
  index = 0,
  searchQuery = "",
  isHighlighted = false,
  onReact,
  onAddComment,
  onShare,
}) {
  // showComments: bật/tắt khung bình luận; commentText: nội dung bình luận đang gõ
  // bursts & burstSeq: quản lý hiệu ứng chữ "+1" bay lên khi thả cảm xúc
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [bursts, setBursts] = useState([]);
  const [burstSeq, setBurstSeq] = useState(0);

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

  // Bấm trực tiếp nút Thích/cảm xúc hiện tại
  function handleMainLike() {
    const nextType = post.reaction || "like";
    const nextEmoji = activeReaction ? activeReaction.emoji : "👍";
    onReact(post.id, nextType);
    triggerBurst(`${nextEmoji} +1`);
  }

  // Chọn 1 cảm xúc cụ thể từ thanh popup nổi
  function handleSelectReaction(item) {
    onReact(post.id, item.type);
    triggerBurst(`${item.emoji} +1`);
  }

  // Luồng xử lý khi gửi bình luận:
  // 1. Chặn reload trang và kiểm tra nội dung sau khi trim()
  // 2. Gọi onAddComment(post.id, trimmed) để App.jsx gắn bình luận vào đúng bài viết
  // 3. Xóa trắng ô nhập commentText
  function handleCommentSubmit(e) {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setCommentText("");
  }

  const reactionBtnClass = activeReaction
    ? `action-pill reacted-${activeReaction.type}`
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

        {post.tag && (
          <span className="post-tag">
            #<HighlightText text={post.tag} query={searchQuery} />
          </span>
        )}
      </div>

      <p className="post-content">
        <HighlightText text={post.content} query={searchQuery} />
      </p>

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
                key={`${activeReaction ? activeReaction.type : "none"}-${burstSeq}`}
                className={burstSeq > 0 ? "pop-icon" : ""}
              >
                {activeReaction ? activeReaction.emoji : "👍"}
              </span>
              <span>{activeReaction ? activeReaction.label : "Thích"}</span>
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
