function MessageHistory({ messages, onSelect, activeId }) {
  return (
    <div className="panel">
      <h3>Message History</h3>
      <p className="muted">Your recently submitted messages.</p>

      {messages.length === 0 ? (
        <p className="muted">No messages yet.</p>
      ) : (
        <div className="history-list">
          {messages.map((item, index) => (
            <div
              key={item.id}
              className={`history-item ${
                activeId === item.id ? "active" : ""
              }`}
              onClick={() => onSelect(item.id)}
            >
              <div>
                <strong>Message {messages.length - index}</strong>
                <p>{item.text}</p>
              </div>

              <span>→</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MessageHistory;