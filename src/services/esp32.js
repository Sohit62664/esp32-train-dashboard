
const ESP32_IP = "http://192.168.137.246";

export async function sendMessage(message) {
  const response = await fetch(`${ESP32_IP}/api/messages`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ message })
  });

  if (!response.ok) {
    throw new Error("Failed to send message");
  }

  return response.json();
}
