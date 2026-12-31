import { NavLink } from "react-router-dom";

const NAV_ITEMS = [
  ["/", "Trang chủ"],
  ["/create", "Đăng bài"],
  ["/map", "Bản đồ"],
  ["/profile", "Hồ sơ"],
  ["/about", "Giới thiệu"],
];

// Thanh điều hướng 5 trang SPA (Buổi 10): NavLink tự động đánh dấu route đang chọn
function Navigation() {
  return (
    <div className="nav-shell">
      <nav className="nav" aria-label="Điều hướng chính">
        {NAV_ITEMS.map(([to, label]) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              isActive ? "nav-link active" : "nav-link"
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export default Navigation;
