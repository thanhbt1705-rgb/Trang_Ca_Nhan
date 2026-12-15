import { useState } from "react";

const sampleNotifications = [
  {
    id: 1,
    text: "Nguyễn Minh Anh đã bình luận về bài viết của bạn.",
    time: "2 phút trước",
  },
  {
    id: 2,
    text: "Phạm Thu Hà đã bày tỏ cảm xúc ❤️ với bài viết của bạn.",
    time: "15 phút trước",
  },
  {
    id: 3,
    text: "Trần Quốc Bảo đã bắt đầu theo dõi bạn.",
    time: "1 giờ trước",
  },
];

function Header({ isDark, onToggleDark }) {
  const [showNotif, setShowNotif] = useState(false);
  const [unreadCount, setUnreadCount] = useState(sampleNotifications.length);

  function handleToggleNotif() {
    setShowNotif((prev) => !prev);
    setUnreadCount(0);
  }

  return (
    <header className="header">
      <div className="header-inner">
        <div className="header-brand">
          <div className="fb-logo" aria-hidden="true">
            f
          </div>
          <div>
            <h1>Letters Social Mini</h1>
            <p>Bảng tin lớp Ứng dụng Web</p>
          </div>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="icon-circle-btn"
            onClick={handleToggleNotif}
            title="Thông báo"
            aria-label="Thông báo"
          >
            🔔
            {unreadCount > 0 && (
              <span className="notif-badge">{unreadCount}</span>
            )}
          </button>

          <button
            type="button"
            className="icon-circle-btn"
            onClick={onToggleDark}
            title={isDark ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
            aria-label="Đổi giao diện sáng tối"
          >
            {isDark ? "☀️" : "🌙"}
          </button>

          {showNotif && (
            <div className="notif-dropdown">
              <h4>Thông báo</h4>
              {sampleNotifications.map((item) => (
                <div key={item.id} className="notif-item">
                  <span>{item.text}</span>
                  <span className="notif-time">{item.time}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
