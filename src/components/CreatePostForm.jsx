import { useState } from "react";

const TOPIC_OPTIONS = ["Học tập", "Công nghệ", "Chia sẻ"];

// Biểu mẫu tạo bài viết mới (tách riêng từ Buổi 7, có kiểm tra dữ liệu rỗng)
function CreatePostForm({ profile, onAddPost }) {
  const [content, setContent] = useState("");
  const [topic, setTopic] = useState("Học tập");
  const [error, setError] = useState("");

  const firstName = profile?.name ? profile.name.trim().split(" ").pop() : "bạn";

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) {
      setError("Vui lòng nhập nội dung bài viết trước khi đăng!");
      return;
    }
    setError("");
    onAddPost(trimmed, topic);
    setContent("");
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

      <div className="create-post-bottom">
        <select
          className="tag-select"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          aria-label="Chọn chủ đề bài viết"
        >
          {TOPIC_OPTIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <button type="submit" className="btn-publish">
          Đăng bài
        </button>
      </div>
    </form>
  );
}

export default CreatePostForm;
