import { useState } from "react";

// Cột bạn bè bên phải: tìm kiếm nhanh và bấm vào từng bạn để xem thông tin cá nhân
function FriendsSidebar({ friends, selectedFriendId, onSelectFriend }) {
  const [query, setQuery] = useState("");

  const trimmed = query.trim().toLowerCase();
  const filteredFriends = trimmed
    ? friends.filter(
        (friend) =>
          friend.name.toLowerCase().includes(trimmed) ||
          (friend.username || "").toLowerCase().includes(trimmed),
      )
    : friends;

  const onlineCount = friends.filter((friend) => friend.online).length;

  return (
    <section className="sidebar-panel" aria-label="Danh sách bạn bè">
      <div className="sidebar-panel-head">
        <h3 className="sidebar-panel-title">👥 Bạn bè ({friends.length})</h3>
        <span className="online-count-chip">🟢 {onlineCount} online</span>
      </div>

      <input
        type="search"
        className="friends-search-input"
        placeholder="🔍 Tìm bạn bè..."
        aria-label="Tìm kiếm bạn bè"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {filteredFriends.length === 0 ? (
        <p className="sidebar-empty-note">
          Không tìm thấy bạn bè nào khớp “{query.trim()}”.
        </p>
      ) : (
        <div className="friends-list">
          {filteredFriends.map((friend) => {
            const isSelected = selectedFriendId === friend.id;
            return (
              <button
                key={friend.id}
                type="button"
                className={
                  isSelected ? "friend-row-btn is-selected" : "friend-row-btn"
                }
                onClick={() => onSelectFriend(friend)}
              >
                <span className="friend-row-avatar-wrap">
                  <img
                    className="friend-row-avatar"
                    src={friend.avatar}
                    alt={friend.name}
                  />
                  {friend.online && <span className="friend-row-online" />}
                </span>

                <div className="friend-row-info">
                  <span className="friend-row-name">{friend.name}</span>
                  <span className="friend-row-status">{friend.statusText}</span>
                </div>

                <span className="friend-row-action" aria-hidden="true">
                  Xem ›
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default FriendsSidebar;
