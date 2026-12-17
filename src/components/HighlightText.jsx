import { findHighlightParts } from "../utils/search";

// Component tô sáng (<mark>) đoạn chữ khớp với từ khóa tìm kiếm (hỗ trợ tiếng Việt không dấu)
function HighlightText({ text, query }) {
  if (!query || !query.trim()) {
    return <>{text}</>;
  }

  const parts = findHighlightParts(text, query);
  return (
    <>
      {parts.map((part, idx) =>
        part.match ? (
          <mark key={idx} className="search-highlight">
            {part.text}
          </mark>
        ) : (
          <span key={idx}>{part.text}</span>
        ),
      )}
    </>
  );
}

export default HighlightText;
