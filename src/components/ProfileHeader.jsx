import { useEffect, useState } from "react";

// Số lượng bộ màu ảnh bìa (tương ứng class .cover-0 đến .cover-3 trong index.css)
const COVER_COUNT = 4;

// Thẻ hồ sơ cá nhân bên cột trái: ảnh bìa, ảnh đại diện phóng to, chỉ số, nút theo dõi và tab chuyển mục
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
  // coverIndex: chỉ số màu ảnh bìa hiện tại; showAvatarModal: trạng thái bật/tắt hộp phóng to avatar
  const [coverIndex, setCoverIndex] = useState(0);
  const [showAvatarModal, setShowAvatarModal] = useState(false);

  // Khi hộp phóng to avatar đang mở, lắng nghe phím Esc để đóng nhanh
  useEffect(() => {
    if (!showAvatarModal) return;
    function onKeyDown(e) {
      if (e.key === "Escape") setShowAvatarModal(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showAvatarModal]);

  // Đổi sang màu ảnh bìa tiếp theo (xoay vòng 0 -> 1 -> 2 -> 3 -> 0) và báo toast qua onNotify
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
          </div>

          <span className="online-status-pill" title="Trạng thái hiện tại">
            <span className="online-status-dot" aria-hidden="true" />
            Đang hoạt động
          </span>
        </div>

        <div className="profile-identity">
          <h2 className="profile-name">
            {profile.name}
            <span className="creator-badge" title="Tài khoản cá nhân">
              ✦
            </span>
          </h2>
          <p className="profile-username">{profile.username}</p>
        </div>

        <p className="profile-bio">{profile.bio}</p>

        <div className="profile-stats-grid">
          <div className="stat-tile">
            <span className="stat-value">{postCount}</span>
            <span className="stat-label">Bài viết</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{totalLikes}</span>
            <span className="stat-label">Lượt thích</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">
              {profile.followers + (isFollowing ? 1 : 0)}
            </span>
            <span className="stat-label">Theo dõi</span>
          </div>
        </div>

        <button
          type="button"
          className={isFollowing ? "btn-follow following" : "btn-follow"}
          onClick={onToggleFollow}
        >
          {isFollowing ? "✓ Đang theo dõi" : "+ Theo dõi"}
        </button>
      </div>

      <div className="profile-tabs-wrap">
        <div className="profile-tabs" role="tablist" aria-label="Mục hồ sơ">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "posts"}
            className={activeTab === "posts" ? "tab active" : "tab"}
            onClick={() => onChangeTab("posts")}
          >
            Bài viết ({postCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "about"}
            className={activeTab === "about" ? "tab active" : "tab"}
            onClick={() => onChangeTab("about")}
          >
            Giới thiệu
          </button>
        </div>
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
            <h3 style={{ margin: "0 0 6px" }}>{profile.name}</h3>
            <p
              style={{
                margin: "0 0 16px",
                color: "var(--text-muted)",
                fontSize: 14,
              }}
            >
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
