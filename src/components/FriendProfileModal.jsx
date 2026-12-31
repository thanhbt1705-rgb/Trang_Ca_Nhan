import { useEffect } from "react";

// Hộp thoại hiển thị đầy đủ thông tin cá nhân của bạn bè khi bấm từ cột Bạn bè
function FriendProfileModal({
  friend,
  posts,
  isFollowing,
  onToggleFollow,
  onFilterByFriend,
  onClose,
}) {
  useEffect(() => {
    if (!friend) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [friend, onClose]);

  if (!friend) return null;

  const friendPosts = posts.filter((post) => post.author === friend.name);
  const friendLikes = friendPosts.reduce((sum, post) => sum + post.likes, 0);

  return (
    <div
      className="modal-backdrop"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Thông tin cá nhân của ${friend.name}`}
    >
      <div
        className="friend-modal-box"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className={`profile-cover friend-modal-cover cover-${friend.coverIndex ?? 0}`}
        >
          <button
            type="button"
            className="friend-modal-close"
            onClick={onClose}
            aria-label="Đóng hồ sơ bạn bè"
            title="Đóng"
          >
            ✕
          </button>
        </div>

        <div className="friend-modal-body">
          <div className="profile-avatar-row">
            <div className="profile-avatar-wrap" style={{ cursor: "default" }}>
              <img
                className="profile-avatar"
                src={friend.avatar}
                alt={friend.name}
              />
            </div>

            <span className="online-status-pill">
              <span
                className={
                  friend.online
                    ? "online-status-dot"
                    : "online-status-dot is-offline"
                }
                aria-hidden="true"
              />
              {friend.statusText}
            </span>
          </div>

          <div className="profile-identity">
            <h2 className="profile-name">{friend.name}</h2>
            <p className="profile-username">{friend.username}</p>
          </div>

          <p className="profile-bio">{friend.bio}</p>

          <div className="profile-stats-grid">
            <div className="stat-tile">
              <span className="stat-value">{friendPosts.length}</span>
              <span className="stat-label">Bài viết</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">{friendLikes}</span>
              <span className="stat-label">Lượt thích</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value">
                {friend.followers + (isFollowing ? 1 : 0)}
              </span>
              <span className="stat-label">Theo dõi</span>
            </div>
          </div>

          <div className="friend-detail-list">
            <div className="friend-detail-item">
              <span aria-hidden="true">🎓</span>
              <span>
                <strong>Học tại:</strong> {friend.school}
              </span>
            </div>
            <div className="friend-detail-item">
              <span aria-hidden="true">📍</span>
              <span>
                <strong>Sống tại:</strong> {friend.location}
              </span>
            </div>
            <div className="friend-detail-item">
              <span aria-hidden="true">✉️</span>
              <span>
                <strong>Email:</strong> {friend.email}
              </span>
            </div>
          </div>

          {friend.skills && friend.skills.length > 0 && (
            <div className="friend-skills-block">
              <span className="friend-skills-title">Kỹ năng</span>
              <div className="skill-list">
                {friend.skills.map((skill) => (
                  <span key={skill} className="skill-tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="friend-modal-actions">
            <button
              type="button"
              className={
                isFollowing ? "btn-follow following" : "btn-follow"
              }
              onClick={() => onToggleFollow(friend)}
            >
              {isFollowing ? "✓ Đang theo dõi" : "+ Theo dõi"}
            </button>

            <button
              type="button"
              className="btn-filter-friend-posts"
              onClick={() => onFilterByFriend(friend)}
            >
              📰 Xem bài viết ({friendPosts.length})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FriendProfileModal;
