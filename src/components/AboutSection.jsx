// Hiển thị phần "Giới thiệu" gồm học vấn, nơi sống, liên hệ, kỹ năng và link trang HTML cá nhân & dự án
function AboutSection({ profile }) {
  const portfolioUrl = `${import.meta.env.BASE_URL}portfolio.html`;

  return (
    <section className="about-card">
      <div className="about-header">
        <h3>Giới thiệu bản thân</h3>
      </div>

      <div className="about-grid">
        <div className="about-tile">
          <div className="about-icon-box" aria-hidden="true">
            🎓
          </div>
          <div>
            <span className="about-label">Đang học tại</span>
            <span className="about-value">{profile.school}</span>
          </div>
        </div>

        <div className="about-tile">
          <div className="about-icon-box" aria-hidden="true">
            📍
          </div>
          <div>
            <span className="about-label">Sống tại</span>
            <span className="about-value">{profile.location}</span>
          </div>
        </div>

        <div className="about-tile">
          <div className="about-icon-box" aria-hidden="true">
            ✉️
          </div>
          <div>
            <span className="about-label">Liên hệ</span>
            <span className="about-value">{profile.email}</span>
          </div>
        </div>
      </div>

      <h4 className="skills-heading">Kỹ năng</h4>
      <div className="skill-list">
        {profile.skills.map((skill) => (
          <span key={skill} className="skill-tag">
            {skill}
          </span>
        ))}
      </div>

      <div className="about-portfolio-box">
        <div className="about-portfolio-text">
          <h4>Trang HTML Giới thiệu &amp; Dự án đã làm</h4>
          <p>
            Xem hồ sơ cá nhân chi tiết của {profile.name} cùng các dự án thực
            hành (Letters Social Mini, Shopping Cart, Catalog Sản phẩm...).
          </p>
        </div>
        <a
          className="btn-portfolio-html"
          href={portfolioUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          🌐 Mở trang HTML cá nhân ↗
        </a>
      </div>
    </section>
  );
}

export default AboutSection;
