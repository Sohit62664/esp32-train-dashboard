function Navbar({ online }) {
  return (
    <nav className="navbar">
      <div className="brand">
        <span className="brand-icon">◈</span>
        <h2>ESP32<span>Connect</span></h2>
      </div>

      <div className="device-status">
        <span className={`status-dot ${online ? "online" : ""}`}></span>
        {online ? "Device Online" : "Device Offline"}
      </div>
    </nav>
  );
}

export default Navbar;