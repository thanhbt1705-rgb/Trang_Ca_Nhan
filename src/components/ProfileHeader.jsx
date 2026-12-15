import { useState } from "react";

const COVER_COUNT = 4;

function ProfileHeader({
  profile,
  postCount,
  totalLikes,
  isFollowing,
  onToggleFollow,
  activeTab,
  onChangeTab,
  onNotify,
}) {
  const [coverIndex, setCoverIndex] = useState(0);
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  function handleChangeCover() {
    setCoverIndex((prev) => (prev + 1) % COVER_COUNT);
    onNotify?.("🎨 Đã đổi màu ảnh bìa!");
  }

  return (
    <section className="profile-card">
      <div className={`profile-cover cover-${coverIndex}`}>
        <button
          type="button"
          className="cover-btn"
          onClick={handleChangeCover}
        >
          🎨 Đổi ảnh bìa
        </button>
      </div>

      <div className="profile-info">
        <div className="profile-avatar-row">
          <div
            className="profile-avatar-wrap"
            onClick={() => setShowAvatarModal(true)}
            title="Nhấn để phóng to ảnh đại diện"
          >
            <img
              className="profile-avatar"
              src={profile.avatar}
              alt={profile.name}
            />
            <span className="online-dot" title="Đang hoạt động" />
          </div>

          <button
            type="button"
            className={
              isFollowing ? "btn-follow following" : "btn-follow"
            }
            onClick={onToggleFollow}
          >
            {isFollowing ? "✓ Đang theo dõi" : "+ Theo dõi"}
          </button>
        </div>

        <div className="profile-top">
          <div>
            <h2 className="profile-name">
              {profile.name}
              <span className="verified-badge" title="Tài khoản cá nhân">
                ✓
              </span>
            </h2>
            <p className="profile-username">
              {profile.username} • 🟢 Đang hoạt động
            </p>
          </div>
        </div>

        <p className="profile-bio">{profile.bio}</p>

        <div className="profile-stats">
          <span>
            <strong>{postCount}</strong> bài viết
          </span>
          <span>
            <strong>{totalLikes}</strong> lượt cảm xúc
          </span>
          <span>
            <strong>{profile.followers + (isFollowing ? 1 : 0)}</strong> người
            theo dõi
          </span>
        </div>
      </div>

      <div className="profile-tabs">
        <button
          type="button"
          className={activeTab === "posts" ? "tab active" : "tab"}
          onClick={() => onChangeTab("posts")}
        >
          Bài viết ({postCount})
        </button>
        <button
          type="button"
          className={activeTab === "about" ? "tab active" : "tab"}
          onClick={() => onChangeTab("about")}
        >
          Giới thiệu
        </button>
      </div>

      {showAvatarModal && (
        <div
          className="modal-backdrop"
          onClick={() => setShowAvatarModal(false)}
        >
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <img
              className="modal-avatar-img"
              src={profile.avatar}
              alt={profile.name}
            />
            <h3 style={{ margin: "0 0 4px" }}>{profile.name}</h3>
            <p style={{ margin: "0 0 14px", color: "var(--text-muted)", fontSize: 14 }}>
              {profile.bio}
            </p>
            <button type="button" onClick={() => setShowAvatarModal(false)}>
              Đóng
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default ProfileHeader;
