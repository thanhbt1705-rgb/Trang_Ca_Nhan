// Danh sách các ngôi sao hiển thị rải đều trên bầu trời khi ở chế độ tối
const STARS = [
  { id: 1, top: "11%", left: "6%", size: 3, delay: "0s", duration: "2.6s" },
  { id: 2, top: "18%", left: "14%", size: 2, delay: "0.7s", duration: "3.1s" },
  { id: 3, top: "28%", left: "4%", size: 2.5, delay: "1.2s", duration: "2.8s" },
  { id: 4, top: "42%", left: "9%", size: 2, delay: "0.4s", duration: "3.4s" },
  { id: 5, top: "58%", left: "5%", size: 3, delay: "1.6s", duration: "2.9s" },
  { id: 6, top: "14%", left: "32%", size: 2, delay: "0.9s", duration: "3.2s" },
  { id: 7, top: "9%", left: "52%", size: 2.5, delay: "0.2s", duration: "2.7s" },
  { id: 8, top: "16%", left: "71%", size: 2, delay: "1.1s", duration: "3.0s" },
  { id: 9, top: "12%", right: "14%", size: 3, delay: "0.5s", duration: "2.5s" },
  { id: 10, top: "24%", right: "5%", size: 2.5, delay: "1.4s", duration: "3.3s" },
  { id: 11, top: "38%", right: "11%", size: 2, delay: "0.8s", duration: "2.8s" },
  { id: 12, top: "52%", right: "4%", size: 3, delay: "1.8s", duration: "3.1s" },
  { id: 13, top: "66%", right: "9%", size: 2, delay: "0.3s", duration: "2.6s" },
  { id: 14, top: "71%", left: "12%", size: 2.5, delay: "1.5s", duration: "3.0s" },
];

// Nền bầu trời động toàn trang: chuyển ngày <-> đêm và tạo hiệu ứng mặt trời / mặt trăng mọc & lặn
function SkyBackdrop({ isDark }) {
  return (
    <div
      className={isDark ? "sky-backdrop is-night" : "sky-backdrop is-day"}
      aria-hidden="true"
    >
      <div className="sky-layer sky-layer-day" />
      <div className="sky-layer sky-layer-night" />

      <div className="backdrop-stars">
        {STARS.map((star) => (
          <span
            key={star.id}
            className="backdrop-star"
            style={{
              top: star.top,
              left: star.left,
              right: star.right,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              animationDuration: star.duration,
            }}
          />
        ))}
      </div>

      <div className="backdrop-clouds">
        <span className="backdrop-cloud cloud-1" />
        <span className="backdrop-cloud cloud-2" />
      </div>

      {/* Mặt trời mọc khi sang chế độ Sáng, lặn khi sang chế độ Tối */}
      <div className="backdrop-celestial backdrop-sun">
        <div className="sun-halo" />
        <svg viewBox="0 0 120 120" fill="none" className="celestial-svg">
          <circle cx="60" cy="60" r="28" fill="url(#pageSunGrad)" />
          <g stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" opacity="0.85">
            <line x1="60" y1="10" x2="60" y2="22" />
            <line x1="60" y1="98" x2="60" y2="110" />
            <line x1="10" y1="60" x2="22" y2="60" />
            <line x1="98" y1="60" x2="110" y2="60" />
            <line x1="24.6" y1="24.6" x2="33.1" y2="33.1" />
            <line x1="86.9" y1="86.9" x2="95.4" y2="95.4" />
            <line x1="95.4" y1="24.6" x2="86.9" y2="33.1" />
            <line x1="33.1" y1="86.9" x2="24.6" y2="95.4" />
          </g>
          <defs>
            <radialGradient id="pageSunGrad" cx="0.35" cy="0.35" r="0.7">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#fbbf24" />
              <stop offset="100%" stopColor="#f59e0b" />
            </radialGradient>
          </defs>
        </svg>
      </div>

      {/* Mặt trăng mọc lên khi sang chế độ Tối, lặn xuống khi sang chế độ Sáng */}
      <div className="backdrop-celestial backdrop-moon">
        <div className="moon-halo" />
        <svg viewBox="0 0 120 120" fill="none" className="celestial-svg">
          <path
            d="M84 74.5A34 34 0 0 1 45.5 26 34 34 0 1 0 84 74.5Z"
            fill="url(#pageMoonGrad)"
          />
          <circle cx="48" cy="54" r="3.5" fill="#fde047" opacity="0.45" />
          <circle cx="62" cy="74" r="2.5" fill="#fde047" opacity="0.4" />
          <defs>
            <linearGradient id="pageMoonGrad" x1="24" y1="24" x2="88" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#fef9c3" />
              <stop offset="100%" stopColor="#fde047" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="backdrop-horizon" />
    </div>
  );
}

export default SkyBackdrop;
