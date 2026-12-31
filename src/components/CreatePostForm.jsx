import { useState } from "react";

const TOPIC_OPTIONS = ["Học tập", "Công nghệ", "Chia sẻ"];

// Biểu mẫu tạo bài viết mới (Buổi 8: đợi kết quả POST từ onAddPost trước khi reset)
function CreatePostForm({
  profile,
  onAddPost,
  sending = false,
  attachedLocation = null,
  onClearLocation,
}) {
  const [content, setContent] = useState("");
  const [topic, setTopic] = useState("Học tập");
  const [error, setError] = useState("");

  const firstName = profile?.name ? profile.name.trim().split(" ").pop() : "bạn";

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanContent = content.trim();
    const cleanAuthor = (profile?.name || "Thành viên").trim();
    if (!cleanContent) {
      setError("Vui lòng nhập nội dung bài viết trước khi đăng!");
      return;
    }
    setError("");
    const isSuccess = await onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
    });
    if (isSuccess !== false) {
      setContent("");
    }
  }

  return (
    <form className="create-post-card" onSubmit={handleSubmit} noValidate>
      <div className="create-post-top">
        {profile?.avatar && (
          <img
            className="mini-avatar"
            src={profile.avatar}
            alt={profile.name}
          />
        )}
        <input
          type="text"
          className={error ? "create-post-input has-error" : "create-post-input"}
          placeholder={`Viết ghi chú mới cùng ${firstName}...`}
          value={content}
          disabled={sending}
          onChange={(e) => {
            setContent(e.target.value);
            if (error && e.target.value.trim()) {
              setError("");
            }
          }}
        />
      </div>

      {error && (
        <p className="form-error" role="alert">
          ⚠️ {error}
        </p>
      )}

      {attachedLocation && (
        <div className="attached-location-pill">
          <span>
            📍 Vị trí đính kèm: {attachedLocation.lat.toFixed(5)},{" "}
            {attachedLocation.lng.toFixed(5)}
          </span>
          {onClearLocation && (
            <button
              type="button"
              className="btn-remove-location"
              onClick={onClearLocation}
              disabled={sending}
            >
              ✕ Bỏ vị trí
            </button>
          )}
        </div>
      )}

      <div className="create-post-bottom">
        <select
          className="tag-select"
          value={topic}
          disabled={sending}
          onChange={(e) => setTopic(e.target.value)}
          aria-label="Chọn chủ đề bài viết"
        >
          {TOPIC_OPTIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button type="submit" className="btn-publish" disabled={sending}>
          {sending ? "Đang gửi..." : "Đăng bài"}
        </button>
      </div>
    </form>
  );
}

export default CreatePostForm;
