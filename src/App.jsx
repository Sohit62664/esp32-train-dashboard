
import { useState } from "react";
import "./App.css";

import Navbar from "./components/Navbar";
import MessageInput from "./components/MessageInput";
import OLEDPreview from "./components/OLEDPreview";
import MessageHistory from "./components/MessageHistory";
import TrainDashboard from "./components/TrainDashboard";

import { sendMessage as sendToESP32 } from "./services/esp32";

import "./App.css";

function App() {
  const [messages, setMessages] = useState([
    { id: 1, text: "Hello Sohit!" },
    { id: 2, text: "ESP32 is connected!" }
  ]);

  const [activeId, setActiveId] = useState(2);
  const [error, setError] = useState("");

  const currentMessage =
    messages.find((m) => m.id === activeId)?.text || "";

  async function sendMessage(text) {
    try {
      setError("");

      await sendToESP32(text);

      const newMessage = {
        id: Date.now(),
        text
      };

      setMessages((prev) => [
        newMessage,
        ...prev
      ]);

      setActiveId(newMessage.id);

      return true;

    } catch (err) {
      console.error("ESP32 Error:", err);
      setError("Failed to send message. Check ESP32 connection.");

      return false;
    }
  }

  function selectMessage(id) {
    setActiveId(id);
  }

  return (
    <div className="app">
      <Navbar online={true} />

      <main className="dashboard">

        <div className="welcome">
          <h1>Device Dashboard</h1>
          <p>Manage your ESP32 OLED display.</p>
        </div>

        {error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <div className="dashboard-grid">

          <div className="left-column">
            <MessageInput onSend={sendMessage} />

            <OLEDPreview
              message={currentMessage}
              index={
                messages.findIndex(
                  (m) => m.id === activeId
                ) + 1
              }
              total={messages.length}
            />
          </div>

          <div className="right-column">
            <MessageHistory
              messages={messages}
              onSelect={selectMessage}
              activeId={activeId}
            />
          </div>

        </div>

        <TrainDashboard onSendToOLED={sendMessage} />

      </main>
    </div>
  );
}

export default App;
