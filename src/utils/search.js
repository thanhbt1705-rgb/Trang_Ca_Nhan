// Chuẩn hóa chuỗi tiếng Việt: tách dấu thanh, đổi đ/Đ -> d/D và chuyển chữ thường để tìm không dấu
export function normalizeText(value = "") {
  return String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

// Kiểm tra một bài viết có khớp từ khóa ở nội dung, tên tác giả, #tag hay bình luận không
export function matchesPost(post, query) {
  const trimmed = String(query ?? "").trim();
  if (!trimmed) return true;

  const normQuery = normalizeText(trimmed);
  const cleanTagQuery = normQuery.replace(/^#+/, "");

  const matchContent = normalizeText(post.content).includes(normQuery);
  const matchAuthor = normalizeText(post.author).includes(normQuery);
  const postTopic = post.topic || post.tag;
  const matchTag =
    Boolean(postTopic) &&
    ((cleanTagQuery.length > 0 &&
      normalizeText(postTopic).includes(cleanTagQuery)) ||
      normalizeText(`#${postTopic}`).includes(normQuery));
  const matchComments = (post.comments || []).some(
    (comment) =>
      normalizeText(comment.text).includes(normQuery) ||
      normalizeText(comment.author).includes(normQuery),
  );

  return matchContent || matchAuthor || matchTag || matchComments;
}

// Tách chuỗi gốc thành các đoạn thường và đoạn khớp từ khóa (giữ nguyên dấu tiếng Việt khi tô sáng)
export function findHighlightParts(text, query) {
  const raw = String(text ?? "").normalize("NFC");
  const cleanQuery = normalizeText(query).replace(/^#+/, "").trim();
  if (!cleanQuery) return [{ text: raw, match: false }];

  const chars = Array.from(raw);
  let normStr = "";
  const charIndexMap = [];

  // Ánh xạ vị trí từng ký tự đã bỏ dấu về lại chỉ số ký tự trong chuỗi gốc
  chars.forEach((ch, idx) => {
    const normChar = normalizeText(ch);
    for (let i = 0; i < normChar.length; i += 1) {
      normStr += normChar[i];
      charIndexMap.push(idx);
    }
  });

  const matchStart = normStr.indexOf(cleanQuery);
  if (matchStart === -1) return [{ text: raw, match: false }];

  const origStart = charIndexMap[matchStart];
  const origEnd = charIndexMap[matchStart + cleanQuery.length - 1] + 1;

  const parts = [];
  if (origStart > 0) {
    parts.push({ text: chars.slice(0, origStart).join(""), match: false });
  }
  parts.push({
    text: chars.slice(origStart, origEnd).join(""),
    match: true,
  });
  if (origEnd < chars.length) {
    parts.push({ text: chars.slice(origEnd).join(""), match: false });
  }
  return parts;
}
