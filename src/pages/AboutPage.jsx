import AboutSection from "../components/AboutSection";

// Trang giới thiệu (/about): tổng hợp kiến thức React Buổi 10 kèm thông tin nhà phát triển và link trang HTML cá nhân
function AboutPage({ profile }) {
  return (
    <div className="about-page-stack">
      <section className="page-card about-intro-card">
        <div className="page-card-head">
          <h2 className="page-card-title">Giới thiệu</h2>
          <span className="version-pill">Buổi 10 • React Router</span>
        </div>
        <p className="about-summary-text">
          <strong>Letters Social Mini</strong> là dự án thực hành môn Ứng dụng
          Web bằng React.
        </p>
        <p className="about-summary-text">
          <strong>Đã học:</strong> Component, Props, State, Form, Conditional
          Rendering, useEffect, REST API, Mapbox và React Router.
        </p>
      </section>

      <AboutSection profile={profile} />
    </div>
  );
}

export default AboutPage;
