import { Link } from "react-router-dom";
import CreatePostForm from "../components/CreatePostForm";

// Trang đăng bài mới (/create): hiển thị biểu mẫu POST API và vị trí đính kèm từ /map
function CreatePostPage({
  profile,
  onAddPost,
  sending,
  sendError,
  attachedLocation,
  onClearLocation,
}) {
  return (
    <section className="create-page-stack">
      <div className="feed-toolbar">
        <h2 className="feed-title">Đăng bài mới</h2>
        {!attachedLocation && (
          <Link to="/map" className="btn-secondary-link">
            🗺️ Chọn vị trí từ Bản đồ
          </Link>
        )}
      </div>

      {sending && (
        <p className="api-status-banner is-loading" role="status">
          📤 Đang gửi bài viết...
        </p>
      )}
      {sendError && (
        <p className="api-status-banner is-error" role="alert">
          ⚠️ {sendError}
        </p>
      )}

      <CreatePostForm
        profile={profile}
        onAddPost={onAddPost}
        sending={sending}
        attachedLocation={attachedLocation}
        onClearLocation={onClearLocation}
      />
    </section>
  );
}

export default CreatePostPage;
