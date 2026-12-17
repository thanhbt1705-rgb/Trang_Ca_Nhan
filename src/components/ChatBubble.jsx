import { useEffect, useRef, useState } from "react";
import { initialFriends } from "../data/friends";

// Kích thước mặc định của nút bong bóng chat và khoảng đệm tối thiểu cách mép màn hình
const BUBBLE_SIZE = 54;
const EDGE_PAD = 12;

// 3 kích thước có sẵn (S / M / L) cho khung cửa sổ chat bạn bè
const CHAT_SIZE_PRESETS = {
  sm: { label: "S", title: "Khung chat nhỏ", width: 290, height: 360 },
  md: { label: "M", title: "Khung chat vừa", width: 340, height: 440 },
  lg: { label: "L", title: "Khung chat lớn", width: 430, height: 540 },
};

// Trả về chuỗi giờ:phút hiện tại (vd: "09:45") để gắn vào tin nhắn mới
function getCurrentTimeLabel() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

// Tạo câu trả lời giả lập từ bạn bè dựa theo từ khóa trong tin nhắn vừa gửi
function buildAutoReply(friendName, messageText) {
  const lower = messageText.toLowerCase();
  const shortName = friendName.trim().split(" ").pop();

  if (lower.includes("chào") || lower.includes("hello") || lower.includes("hi")) {
    return `Chào bạn nhé! ${shortName} đang online đây 👋`;
  }
  if (lower.includes("họp") || lower.includes("mấy giờ") || lower.includes("nhóm")) {
    return "Tầm 19h30 tối nay tụi mình trao đổi tiếp nha!";
  }
  if (lower.includes("react") || lower.includes("code") || lower.includes("web")) {
    return "Ok luôn, có gì gửi đoạn code qua đây mình xem cùng cho 💡";
  }
  return `Đã nhận tin nhắn từ bạn nè! 👍 (${shortName})`;
}

// Giới hạn tọa độ (x, y) để bong bóng chat không bao giờ bị kéo ra ngoài màn hình
function clampPosition(x, y, vw, vh) {
  const maxX = Math.max(EDGE_PAD, vw - BUBBLE_SIZE - EDGE_PAD);
  const maxY = Math.max(EDGE_PAD, vh - BUBBLE_SIZE - EDGE_PAD);
  return {
    x: Math.min(Math.max(EDGE_PAD, x), maxX),
    y: Math.min(Math.max(EDGE_PAD, y), maxY),
  };
}

// Bong bóng chat bạn bè nổi: kéo thả tự do mọi nơi trên trang và tùy chỉnh to/nhỏ khung chat
function ChatBubble() {
  // friends: danh sách bạn & tin nhắn; activeFriendId: người đang chat; draft: tin nhắn đang gõ
  const [friends, setFriends] = useState(initialFriends);
  const [activeFriendId, setActiveFriendId] = useState(initialFriends[0].id);
  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [typingFriendId, setTypingFriendId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [chatPreset, setChatPreset] = useState("md");
  const [chatSize, setChatSize] = useState({
    width: CHAT_SIZE_PRESETS.md.width,
    height: CHAT_SIZE_PRESETS.md.height,
  });

  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== "undefined" ? window.innerWidth : 1200,
    h: typeof window !== "undefined" ? window.innerHeight : 800,
  }));

  const [pos, setPos] = useState(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1200;
    const h = typeof window !== "undefined" ? window.innerHeight : 800;
    return clampPosition(w - BUBBLE_SIZE - 20, h - BUBBLE_SIZE - 80, w, h);
  });

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const replyTimerRef = useRef(null);

  const totalUnread = friends.reduce((sum, f) => sum + f.unread, 0);
  const activeFriend =
    friends.find((f) => f.id === activeFriendId) || friends[0];

  useEffect(() => {
    function handleResize() {
      const w = window.innerWidth;
      const h = window.innerHeight;
      setViewport({ w, h });
      setPos((prev) => clampPosition(prev.x, prev.y, w, h));
    }

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [isOpen, activeFriend?.messages.length, typingFriendId]);

  useEffect(() => {
    if (!isOpen) return;
    inputRef.current?.focus();

    function handleEscape(e) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    };
  }, []);

  // Luồng kéo thả bằng Pointer Events (hỗ trợ cả chuột và cảm ứng):
  // - Nếu di chuyển > 5px thì tính là đang kéo vị trí (hasMoved = true)
  // - Nếu không kéo (chỉ click) và toggleOnTap = true thì đóng/mở khung chat
  function startDrag(e, toggleOnTap) {
    if (e.button !== undefined && e.button !== 0) return;

    const startX = e.clientX;
    const startY = e.clientY;
    const originX = pos.x;
    const originY = pos.y;
    let hasMoved = false;

    function onPointerMove(moveEvent) {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;

      if (!hasMoved && Math.hypot(dx, dy) > 5) {
        hasMoved = true;
        setIsDragging(true);
      }

      if (hasMoved) {
        setPos(
          clampPosition(
            originX + dx,
            originY + dy,
            window.innerWidth,
            window.innerHeight,
          ),
        );
      }
    }

    function onPointerUp() {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      setIsDragging(false);

      if (!hasMoved && toggleOnTap) {
        const nextOpen = !isOpen;
        setIsOpen(nextOpen);
        if (nextOpen) {
          setFriends((prev) =>
            prev.map((f) =>
              f.id === activeFriendId && f.unread > 0
                ? { ...f, unread: 0 }
                : f,
            ),
          );
        }
      }
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  }

  // Đổi nhanh kích thước khung chat theo mẫu S / M / L
  function handleSelectChatPreset(presetKey) {
    const preset = CHAT_SIZE_PRESETS[presetKey];
    if (!preset) return;
    setChatPreset(presetKey);
    setChatSize({ width: preset.width, height: preset.height });
  }

  // Kéo góc viền khung chat để thay đổi width/height tự do theo hướng mở của khung
  function handleStartPanelResize(e, alignRight, openAbove, currentW, currentH) {
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const xSign = alignRight ? -1 : 1;
    const ySign = openAbove ? -1 : 1;
    setIsResizing(true);

    function onPointerMove(moveEvent) {
      const dx = moveEvent.clientX - startX;
      const dy = moveEvent.clientY - startY;
      const maxW = Math.min(580, window.innerWidth - EDGE_PAD * 2);
      const maxH = Math.min(680, window.innerHeight - EDGE_PAD * 2);

      const nextW = Math.min(Math.max(260, Math.round(currentW + dx * xSign)), maxW);
      const nextH = Math.min(Math.max(260, Math.round(currentH + dy * ySign)), maxH);

      setChatPreset("custom");
      setChatSize({ width: nextW, height: nextH });
    }

    function onPointerUp() {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      setIsResizing(false);
    }

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
  }

  function handleSelectFriend(friendId) {
    setActiveFriendId(friendId);
    setFriends((prev) =>
      prev.map((f) => (f.id === friendId ? { ...f, unread: 0 } : f)),
    );
    inputRef.current?.focus();
  }

  // Luồng xử lý khi gửi tin nhắn chat:
  // 1. Kiểm tra nội dung sau trim(), thêm tin nhắn "me" vào hội thoại của activeFriend
  // 2. Xóa trắng ô nhập (draft) và bật trạng thái "... đang nhập..."
  // 3. Sau 650ms tự động chèn phản hồi từ buildAutoReply và tắt trạng thái đang nhập
  function handleSendMessage(textToSend) {
    const trimmed = textToSend.trim();
    if (!trimmed) return;

    const targetId = activeFriend.id;
    const targetName = activeFriend.name;
    const timeNow = getCurrentTimeLabel();

    setFriends((prev) =>
      prev.map((f) =>
        f.id === targetId
          ? {
              ...f,
              unread: 0,
              messages: [
                ...f.messages,
                { id: Date.now(), sender: "me", text: trimmed, time: timeNow },
              ],
            }
          : f,
      ),
    );
    setDraft("");
    setTypingFriendId(targetId);

    if (replyTimerRef.current) clearTimeout(replyTimerRef.current);
    replyTimerRef.current = setTimeout(() => {
      const replyText = buildAutoReply(targetName, trimmed);
      setFriends((prev) =>
        prev.map((f) =>
          f.id === targetId
            ? {
                ...f,
                messages: [
                  ...f.messages,
                  {
                    id: Date.now() + 1,
                    sender: "friend",
                    text: replyText,
                    time: getCurrentTimeLabel(),
                  },
                ],
              }
            : f,
        ),
      );
      setTypingFriendId((current) => (current === targetId ? null : current));
    }, 650);
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    handleSendMessage(draft);
  }

  // Tính vị trí & kích thước khung chat hợp lệ trong màn hình
  const alignRight = pos.x + BUBBLE_SIZE / 2 > viewport.w / 2;
  const panelWidth = Math.min(chatSize.width, viewport.w - EDGE_PAD * 2);
  const maxPanelHeight = Math.min(chatSize.height, viewport.h - EDGE_PAD * 2);

  const rawLeft = alignRight ? pos.x + BUBBLE_SIZE - panelWidth : pos.x;
  const panelLeft = Math.min(
    Math.max(EDGE_PAD, rawLeft),
    Math.max(EDGE_PAD, viewport.w - panelWidth - EDGE_PAD),
  );

  const spaceAbove = pos.y - EDGE_PAD - 10;
  const spaceBelow = viewport.h - (pos.y + BUBBLE_SIZE) - EDGE_PAD - 10;
  const openAbove = spaceAbove >= spaceBelow;
  const panelHeight = Math.min(
    maxPanelHeight,
    Math.max(250, openAbove ? spaceAbove : spaceBelow),
  );
  const panelTop = openAbove
    ? Math.max(EDGE_PAD, pos.y - panelHeight - 10)
    : Math.min(
        pos.y + BUBBLE_SIZE + 10,
        Math.max(EDGE_PAD, viewport.h - panelHeight - EDGE_PAD),
      );

  const resizeCornerClass = openAbove
    ? alignRight
      ? "corner-tl"
      : "corner-tr"
    : alignRight
      ? "corner-bl"
      : "corner-br";

  return (
    <>
      <button
        type="button"
        className={[
          "chat-bubble-fab",
          isDragging ? "is-dragging" : "",
          isOpen ? "is-open" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
        onPointerDown={(e) => startDrag(e, true)}
        title="Nhấn để chat với bạn bè · Giữ chuột để kéo đi mọi nơi"
        aria-label="Trò chuyện với bạn bè"
        aria-expanded={isOpen}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 6.5C4 5.119 5.119 4 6.5 4H17.5C18.881 4 20 5.119 20 6.5V14.5C20 15.881 18.881 17 17.5 17H9L4.8 20.15C4.47 20.398 4 20.162 4 19.75V6.5Z"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <circle cx="9" cy="10.5" r="1.2" fill="#FCD34D" />
          <circle cx="12" cy="10.5" r="1.2" fill="#FCD34D" />
          <circle cx="15" cy="10.5" r="1.2" fill="#FCD34D" />
        </svg>

        {totalUnread > 0 && (
          <span className="chat-fab-badge">{totalUnread}</span>
        )}
      </button>

      {isOpen && (
        <section
          className={isResizing ? "chat-panel is-resizing" : "chat-panel"}
          style={{
            left: `${panelLeft}px`,
            top: `${panelTop}px`,
            width: `${panelWidth}px`,
            height: `${panelHeight}px`,
          }}
          role="dialog"
          aria-label="Trò chuyện với bạn bè"
        >
          <div
            className={`chat-resize-handle ${resizeCornerClass}`}
            onPointerDown={(e) =>
              handleStartPanelResize(
                e,
                alignRight,
                openAbove,
                panelWidth,
                panelHeight,
              )
            }
            title="Kéo góc này để chỉnh to/nhỏ khung chat"
            aria-label="Kéo để thay đổi kích thước khung chat"
          />

          <header
            className="chat-panel-header"
            onPointerDown={(e) => {
              if (e.target.closest("button")) return;
              startDrag(e, false);
            }}
            title="Giữ và kéo thanh này để di chuyển khung chat"
          >
            <div className="chat-panel-title-group">
              <span className="chat-drag-grip" aria-hidden="true">
                ⋮⋮
              </span>
              <div>
                <h4>Trò chuyện bạn bè</h4>
                <span className="chat-panel-sub">
                  Kéo viền góc để chỉnh to/nhỏ
                </span>
              </div>
            </div>

            <div className="chat-header-controls">
              <div className="chat-size-pills" aria-label="Chọn cỡ khung chat">
                {Object.entries(CHAT_SIZE_PRESETS).map(([key, preset]) => (
                  <button
                    key={key}
                    type="button"
                    className={
                      chatPreset === key
                        ? "chat-size-pill is-active"
                        : "chat-size-pill"
                    }
                    onClick={() => handleSelectChatPreset(key)}
                    title={preset.title}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="chat-close-btn"
                onClick={() => setIsOpen(false)}
                aria-label="Đóng khung chat"
                title="Thu gọn"
              >
                ✕
              </button>
            </div>
          </header>

          <div
            className="chat-friends-strip"
            role="tablist"
            aria-label="Danh sách bạn bè"
          >
            {friends.map((friend) => {
              const isSelected = friend.id === activeFriend.id;
              return (
                <button
                  key={friend.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={
                    isSelected
                      ? "chat-friend-chip is-selected"
                      : "chat-friend-chip"
                  }
                  onClick={() => handleSelectFriend(friend.id)}
                >
                  <span className="chat-friend-avatar-wrap">
                    <img
                      className="chat-friend-avatar"
                      src={friend.avatar}
                      alt={friend.name}
                    />
                    {friend.online && <span className="chat-friend-online" />}
                    {friend.unread > 0 && (
                      <span className="chat-friend-unread">
                        {friend.unread}
                      </span>
                    )}
                  </span>
                  <span className="chat-friend-name">{friend.shortName}</span>
                </button>
              );
            })}
          </div>

          <div className="chat-active-peer">
            <img
              className="chat-peer-avatar"
              src={activeFriend.avatar}
              alt={activeFriend.name}
            />
            <div>
              <div className="chat-peer-name">{activeFriend.name}</div>
              <div className="chat-peer-status">
                {activeFriend.online ? "🟢 " : "⚪ "}
                {activeFriend.statusText}
              </div>
            </div>
          </div>

          <div className="chat-messages-list">
            {activeFriend.messages.map((msg) => (
              <div
                key={msg.id}
                className={
                  msg.sender === "me"
                    ? "chat-msg-row is-me"
                    : "chat-msg-row is-friend"
                }
              >
                <div className="chat-msg-bubble">
                  <div>{msg.text}</div>
                  <span className="chat-msg-time">{msg.time}</span>
                </div>
              </div>
            ))}

            {typingFriendId === activeFriend.id && (
              <div className="chat-msg-row is-friend">
                <div className="chat-msg-bubble is-typing">
                  {activeFriend.shortName} đang nhập...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form className="chat-input-bar" onSubmit={handleFormSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="chat-input"
              placeholder={`Nhắn cho ${activeFriend.shortName}...`}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <button
              type="button"
              className="chat-quick-emoji"
              onClick={() => handleSendMessage("👍")}
              title="Gửi 👍"
              aria-label="Gửi biểu tượng thích"
            >
              👍
            </button>
            <button
              type="submit"
              className="chat-send-btn"
              disabled={!draft.trim()}
            >
              Gửi
            </button>
          </form>
        </section>
      )}
    </>
  );
}

export default ChatBubble;
