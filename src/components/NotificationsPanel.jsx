// Cột thông báo bên trái: hiển thị thông báo mới nhất và cho phép đánh dấu đã đọc
function NotificationsPanel({
  notifications,
  unreadCount,
  onMarkOneRead,
  onMarkAllRead,
}) {
  return (
    <section className="sidebar-panel" aria-label="Thông báo">
      <div className="sidebar-panel-head">
        <h3 className="sidebar-panel-title">
          🔔 Thông báo
          {unreadCount > 0 && (
            <span className="sidebar-count-badge">{unreadCount}</span>
          )}
        </h3>

        {unreadCount > 0 && (
          <button
            type="button"
            className="btn-link-muted"
            onClick={onMarkAllRead}
          >
            Đọc tất cả
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <p className="sidebar-empty-note">Chưa có thông báo nào.</p>
      ) : (
        <div className="sidebar-notif-list">
          {notifications.map((item) => (
            <button
              key={item.id}
              type="button"
              className={
                item.read
                  ? "sidebar-notif-item"
                  : "sidebar-notif-item is-unread"
              }
              onClick={() => onMarkOneRead(item.id)}
            >
              <span className="sidebar-notif-dot" aria-hidden="true" />
              <div className="sidebar-notif-body">
                <span className="sidebar-notif-text">{item.text}</span>
                <span className="sidebar-notif-time">{item.time}</span>
              </div>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export default NotificationsPanel;
