import { useEffect, useState } from "react";

const REACTIONS = [
  { type: "like", emoji: "👍", label: "Thích" },
  { type: "love", emoji: "❤️", label: "Yêu thích" },
  { type: "haha", emoji: "😆", label: "Haha" },
  { type: "wow", emoji: "😮", label: "Wow" },
  { type: "sad", emoji: "😢", label: "Buồn" },
  { type: "angry", emoji: "😡", label: "Phẫn nộ" },
];

function getInitials(name) {
  const parts = name.trim().split(" ");
  return parts[parts.length - 1]?.[0]?.toUpperCase() || "U";
}

function PostCard({ post, index = 0, onReact, onAddComment, onShare }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [bursts, setBursts] = useState([]);
  const [burstSeq, setBurstSeq] = useState(0);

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

  function handleMainLike() {
    const nextType = post.reaction || "like";
    const nextEmoji = activeReaction ? activeReaction.emoji : "👍";
    onReact(post.id, nextType);
    triggerBurst(`${nextEmoji} +1`);
  }

  function handleSelectReaction(item) {
    onReact(post.id, item.type);
    triggerBurst(`${item.emoji} +1`);
  }

  function handleCommentSubmit(e) {
    e.preventDefault();
    const trimmed = commentText.trim();
    if (!trimmed) return;
    onAddComment(post.id, trimmed);
    setCommentText("");
  }

  const reactionBtnClass = activeReaction
    ? `fb-action-btn reacted-${activeReaction.type}`
    : "fb-action-btn";

  return (
    <article
      className="post-card"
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
              <strong>{post.author}</strong>
              {post.tag && <span className="post-tag">#{post.tag}</span>}
            </div>
            <div className="post-time">{post.time} • 🌐</div>
          </div>
        </div>
      </div>

      <p className="post-content">{post.content}</p>

      <div className="post-summary">
        <div className="reaction-summary-left">
          <span className="reaction-pill-group">
            {summaryEmojis.map((emoji, idx) => (
              <span key={`${emoji}-${idx}`} className="reaction-pill-icon">
                {emoji}
              </span>
            ))}
          </span>
          <span>{post.likes} lượt thích</span>
        </div>
        <span>{comments.length} bình luận</span>
      </div>

      <div className="post-actions-bar">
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
          className="fb-action-btn"
          onClick={() => setShowComments((prev) => !prev)}
        >
          <span>💬</span>
          <span>Bình luận</span>
        </button>

        <button
          type="button"
          className="fb-action-btn"
          onClick={() => onShare(post)}
        >
          <span>↗️</span>
          <span>Chia sẻ</span>
        </button>
      </div>

      {showComments && (
        <div className="comments-box">
          {comments.map((comment) => (
            <div key={comment.id} className="comment-item">
              <div className="comment-avatar-badge">
                {getInitials(comment.author)}
              </div>
              <div>
                <div className="comment-bubble">
                  <span className="comment-author">{comment.author}</span>
                  <span>{comment.text}</span>
                </div>
                <div className="comment-time">{comment.time}</div>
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
            <button type="submit">Gửi</button>
          </form>
        </div>
      )}
    </article>
  );
}

export default PostCard;
