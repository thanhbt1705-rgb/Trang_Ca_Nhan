import { Link } from "react-router-dom";

// Trang hồ sơ cá nhân (/profile): hiển thị thông tin người dùng, thống kê hoạt động và liên kết nhanh
function ProfilePage({
  profile,
  postCount,
  totalLikes,
  isFollowing,
  onToggleFollow,
}) {
  const portfolioUrl = `${import.meta.env.BASE_URL}portfolio.html`;

  return (
    <section className="page-card profile-page-card">
      <div className="page-card-head">
        <h2 className="page-card-title">Hồ sơ cá nhân</h2>
        <span className="version-pill">Letters Social Mini 5.0</span>
      </div>

      <div className="profile-page-hero">
        <img
          className="profile-page-avatar"
          src={profile.avatar}
          alt={profile.name}
        />
        <div>
          <h3 className="profile-page-name">{profile.name}</h3>
          <p className="profile-page-handle">{profile.username}</p>
          <p className="profile-page-meta">
            <strong>Ngành:</strong> Lập trình Web
          </p>
          <p className="profile-page-meta">
            <strong>Trường:</strong> {profile.school}
          </p>
          <p className="profile-page-meta">
            <strong>Ứng dụng:</strong> Letters Social Mini 5.0
          </p>
        </div>
      </div>

      <p className="profile-page-bio">{profile.bio}</p>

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

      <div className="profile-page-actions">
        <button
          type="button"
          className={isFollowing ? "btn-follow following" : "btn-follow"}
          onClick={onToggleFollow}
        >
          {isFollowing ? "✓ Đang theo dõi" : "+ Theo dõi"}
        </button>
        <Link to="/about" className="btn-secondary-link">
          ℹ️ Giới thiệu &amp; Dự án
        </Link>
        <a
          className="btn-secondary-link"
          href={portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          🌐 Trang HTML cá nhân ↗
        </a>
      </div>
    </section>
  );
}

export default ProfilePage;
