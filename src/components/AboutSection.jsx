function AboutSection({ profile }) {
  return (
    <section className="about-card">
      <h3>Giới thiệu bản thân</h3>

      <div className="about-row">
        <span>🎓</span>
        <span>
          <strong>Đang học tại:</strong> {profile.school}
        </span>
      </div>
      <div className="about-row">
        <span>📍</span>
        <span>
          <strong>Sống tại:</strong> {profile.location}
        </span>
      </div>
      <div className="about-row">
        <span>✉️</span>
        <span>
          <strong>Liên hệ:</strong> {profile.email}
        </span>
      </div>

      <h4 style={{ marginBottom: 6 }}>Kỹ năng</h4>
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
