// Hiển thị tab "Giới thiệu" gồm thông tin học vấn, nơi sống, liên hệ và thẻ kỹ năng từ profile
function AboutSection({ profile }) {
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
    </section>
  );
}

export default AboutSection;
