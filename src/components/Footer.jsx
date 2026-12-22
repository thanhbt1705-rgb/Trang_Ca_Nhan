import { useState } from "react";

// Chân trang hiển thị biểu mẫu góp ý nhanh và thông tin bản quyền của ứng dụng
function Footer() {
  const [feedback, setFeedback] = useState("");
  const [feedbackError, setFeedbackError] = useState("");
  const [submittedMessage, setSubmittedMessage] = useState("");

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const trimmed = feedback.trim();
    if (!trimmed) {
      setFeedbackError("Vui lòng nhập nội dung góp ý trước khi gửi!");
      setSubmittedMessage("");
      return;
    }
    setFeedbackError("");
    setSubmittedMessage(trimmed);
    setFeedback("");
  }

  return (
    <footer className="footer">
      <div className="footer-inner">
        <form className="footer-feedback-form" onSubmit={handleFeedbackSubmit}>
          <label htmlFor="footer-feedback-input" className="footer-feedback-label">
            Góp ý cho trang:
          </label>
          <input
            id="footer-feedback-input"
            type="text"
            className="footer-feedback-input"
            placeholder="Nhập góp ý của bạn..."
            value={feedback}
            onChange={(e) => {
              setFeedback(e.target.value);
              if (feedbackError && e.target.value.trim()) {
                setFeedbackError("");
              }
            }}
          />
          <button type="submit" className="footer-feedback-btn">
            Gửi góp ý
          </button>
        </form>

        {feedbackError && (
          <p className="footer-feedback-error" role="alert">
            ⚠️ {feedbackError}
          </p>
        )}

        {submittedMessage && (
          <p className="footer-feedback-success" role="status">
            ✅ Cảm ơn bạn đã góp ý: “{submittedMessage}”
          </p>
        )}

        <div className="footer-copy">
          © 2026 | Letters Social Mini • Không gian chia sẻ & học tập
        </div>
      </div>
    </footer>
  );
}

export default Footer;
