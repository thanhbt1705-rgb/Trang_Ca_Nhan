const API_URL = "https://jsonplaceholder.typicode.com/posts";

// Tải danh sách 5 bài viết mẫu từ JSONPlaceholder và ánh xạ về đúng cấu trúc PostCard
export async function getPosts(signal) {
  const response = await fetch(API_URL + "?_limit=5", { signal });
  if (!response.ok) throw new Error("Không tải được bài viết");
  const data = await response.json();
  // Ánh xạ dữ liệu API về đúng cấu trúc PostCard cũ.
  return data.map((item) => ({
    id: `api-${item.id}`,
    author: `Thành viên ${item.userId}`,
    time: "Từ API",
    topic: "Công nghệ",
    tag: "Công nghệ",
    content: item.body,
    likes: 0,
    liked: false,
    reaction: null,
    comments: [],
  }));
}

// Gửi bài viết mới lên JSONPlaceholder (POST mô phỏng trả về JSON)
export async function sendPost(post) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: post.topic,
      body: post.content,
      userId: 1,
    }),
  });
  if (!response.ok) throw new Error("Gửi bài viết thất bại");
  return response.json();
}
