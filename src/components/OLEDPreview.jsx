function OLEDPreview({ message, index, total }) {
  return (
    <div className="panel">
      <h3>OLED Display Preview</h3>

      <div className="oled">
        <div className="oled-face">☺</div>

        <div className="oled-message">
          {message || "Waiting for message..."}
        </div>
      </div>

      <div className="oled-footer">
        <span>SSD1306 · 128 × 64</span>
        <span>{index}/{total}</span>
      </div>
    </div>
  );
}

export default OLEDPreview;