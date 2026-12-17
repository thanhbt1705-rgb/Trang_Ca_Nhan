// Danh sách bạn bè và lịch sử tin nhắn mẫu dùng cho bong bóng chat (ChatBubble.jsx)
export const initialFriends = [
  {
    id: "minh-anh",
    name: "Nguyễn Minh Anh",
    shortName: "Minh Anh",
    avatar: "https://i.pravatar.cc/150?img=5",
    online: true,
    statusText: "Đang hoạt động",
    unread: 1,
    messages: [
      {
        id: 1,
        sender: "friend",
        text: "Chào Khang! Bạn làm xong phần React chưa?",
        time: "08:25",
      },
      {
        id: 2,
        sender: "me",
        text: "Mình vừa cập nhật giao diện mới cho web rồi nè!",
        time: "08:27",
      },
      {
        id: 3,
        sender: "friend",
        text: "Xịn quá, lát gửi link mình xem thử nha ✨",
        time: "08:30",
      },
    ],
  },
  {
    id: "quoc-bao",
    name: "Trần Quốc Bảo",
    shortName: "Quốc Bảo",
    avatar: "https://i.pravatar.cc/150?img=11",
    online: true,
    statusText: "Đang hoạt động",
    unread: 1,
    messages: [
      {
        id: 1,
        sender: "friend",
        text: "Ê, chiều nay nhóm mình họp bài Ứng dụng Web lúc mấy giờ vậy?",
        time: "09:10",
      },
    ],
  },
  {
    id: "thu-ha",
    name: "Phạm Thu Hà",
    shortName: "Thu Hà",
    avatar: "https://i.pravatar.cc/150?img=9",
    online: true,
    statusText: "Đang hoạt động",
    unread: 0,
    messages: [
      {
        id: 1,
        sender: "friend",
        text: "Làm Ny mình nhé bạn 😘",
        time: "10:05",
      },
    ],
  },
  {
    id: "hoai-nam",
    name: "Lê Hoài Nam",
    shortName: "Hoài Nam",
    avatar: "https://i.pravatar.cc/150?img=15",
    online: false,
    statusText: "Hoạt động 12 phút trước",
    unread: 0,
    messages: [
      {
        id: 1,
        sender: "friend",
        text: "Cần hỗ trợ phần Props/State thì nhắn mình nhé 👍",
        time: "10:40",
      },
    ],
  },
  {
    id: "gia-huy",
    name: "Võ Gia Huy",
    shortName: "Gia Huy",
    avatar: "https://i.pravatar.cc/150?img=14",
    online: true,
    statusText: "Đang hoạt động",
    unread: 0,
    messages: [
      {
        id: 1,
        sender: "friend",
        text: "Cùng đẩy tiến độ Letters Social Mini nào 🚀",
        time: "13:15",
      },
    ],
  },
];
