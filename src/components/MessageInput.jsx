import { useState } from "react";

function MessageInput({ onSend }) {
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (!message.trim()) return;

    onSend(message.trim());
    setMessage("");
  }

  return (
    <div className="panel">
      <h3>Send a Message</h3>
      <p className="muted">Send text directly to your OLED display.</p>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Type your message..."
          value={message}
          maxLength={80}
          onChange={(e) => setMessage(e.target.value)}
        />

        <button type="submit">Send Message ↗</button>
      </form>

      <p className="character-count">
        {message.length}/80 characters
      </p>
    </div>
  );
}

export default MessageInput;