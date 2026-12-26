# ESP32 OLED Message & Train Dashboard

A full-stack IoT project that connects an ESP32-powered SSD1306 OLED display with a modern React dashboard. Send custom messages wirelessly, explore train information for Bhopal Junction, and display selected train details directly on the physical OLED.

## Features

- **Wireless OLED Messaging:** Send custom messages from a web dashboard to an ESP32 over Wi-Fi.
- **Live OLED Preview:** Preview messages before displaying them on the physical screen.
- **Message History:** View and reuse previously submitted messages.
- **Train Information:** Retrieve Bhopal Junction train information through the RailRadar API.
- **Train Search:** Search trains by name, number, or destination.
- **Train-to-OLED:** Send selected train details directly to the OLED display.
- **Physical Button Control:** Switch between the current and previous messages using a push button.
- **Responsive UI:** Dashboard interface for desktop and mobile devices.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, CSS |
| Backend | Node.js, Express, CORS, Dotenv |
| External API | RailRadar API |
| Hardware | ESP32, SSD1306 OLED, Push Button |
| Firmware | Arduino C++, ArduinoJson |

## System Architecture

```text
                 React Dashboard
                       |
              +--------+--------+
              |                 |
         Send Message       Fetch Trains
              |                 |
              v                 v
          ESP32 HTTP         Node.js Backend
           Server                 |
              |                   v
              |              RailRadar API
              |                   |
              |<---- Train Data --+
              |
              v
         SSD1306 OLED
              ^
              |
         Physical Button
```

The React frontend communicates directly with the ESP32 to send messages. Train information is retrieved through the Node.js backend, keeping the RailRadar API key out of the frontend.



## Screenshots & Hardware Implementation

### 1. Web Dashboard

The React-based dashboard provides an interface to search trains, view schedules, preview OLED messages, and send selected train information to the ESP32.

![Web Dashboard](docs/images/dashboard.png)

### 2. Train Timetable

Displays train information for Bhopal Junction, including train numbers, arrival times, departure times, and running days.

![Train Timetable](docs/images/Time-Table.png)

### 3. Physical Hardware Implementation

The ESP32 receives messages wirelessly from the React dashboard and displays the selected information on the SSD1306 OLED.

![ESP32 Hardware Setup](docs/images/hardware-setup.jpg)


## Project Structure

```text
esp32-train-dashboard/
│
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   └── .env.example
│
├── firmware/
│   ├── ESP32_Train_Dashboard.ino
│   └── secrets.example.h
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── MessageInput.jsx
│   │   ├── OLEDPreview.jsx
│   │   ├── MessageHistory.jsx
│   │   └── TrainDashboard.jsx
│   │
│   ├── services/
│   │   ├── esp32.js
│   │   └── trainApi.js
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

**Note:** `firmware/secrets.h` and `backend/.env` contain private credentials and must remain local. Only their example templates should be committed.

## Hardware Requirements

- ESP32 development board
- SSD1306 OLED display (128 × 64, I2C)
- Push button
- Jumper wires
- USB data cable

### Hardware Connections

| ESP32 Pin | Component |
|---|---|
| GPIO 21 | OLED SDA |
| GPIO 22 | OLED SCL |
| GPIO 18 | Push Button |
| 3.3V | OLED VCC |
| GND | OLED GND and Button GND |

**OLED Configuration**
- Resolution: 128 × 64
- Interface: I2C
- I2C Address: `0x3C`

The push button uses `INPUT_PULLUP`. One terminal connects to GPIO 18 and the other to GND.

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/Sohit62664/esp32-train-dashboard.git
cd esp32-train-dashboard
```

### 2. Configure ESP32 Firmware

Install the following Arduino libraries:

- Adafruit GFX Library
- Adafruit SSD1306
- ArduinoJson

The ESP32 Arduino board package also provides the Wi-Fi, WebServer, and Wire libraries.

Create your local Wi-Fi configuration:

1. Copy `firmware/secrets.example.h`.
2. Rename the copy to `secrets.h` in the same folder.
3. Add your Wi-Fi credentials:

```cpp
#pragma once

const char* ssid = "YOUR_WIFI_NAME";
const char* password = "YOUR_WIFI_PASSWORD";
```

Open `firmware/ESP32_Train_Dashboard.ino` in Arduino IDE.

Select your ESP32 board and USB port, then upload the firmware.

Open Serial Monitor at **115200 baud** and note the ESP32 IP address.

### 3. Configure the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside `backend/`:

```env
PORT=5000
RAILRADAR_API_KEY=your_railradar_api_key
```

Start the backend:

```bash
node server.js
```

Backend URL:

`http://localhost:5000`

Train information endpoint:

`GET /api/trains/bhopal`

### 4. Configure the Frontend

Open another terminal in the project root:

```bash
npm install
```

Update `src/services/esp32.js` with your ESP32 IP address:

```javascript
const ESP32_IP = "http://YOUR_ESP32_IP";
```

Verify the backend URL in `src/services/trainApi.js`:

```javascript
const BACKEND_URL = "http://localhost:5000";
```

Start the frontend:

```bash
npm run dev
```

Open the URL provided by Vite, usually:

`http://localhost:5173`

## API Endpoints

### ESP32 HTTP Server

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/messages` | Send a message to the OLED |
| OPTIONS | `/api/messages` | Handle CORS preflight requests |
| GET | `/send?msg=message` | Legacy message submission route |
| GET | `/` | Check ESP32 server status |

**Example request**

```http
POST /api/messages
Content-Type: application/json
```

Request body:

```json
{
  "message": "Hello from the dashboard"
}
```

The ESP32 validates incoming JSON and accepts messages up to 100 characters.

### Node.js Backend

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/trains/bhopal` | Retrieve Bhopal Junction train information |

## Running the Complete Project

1. Connect the OLED and push button to the ESP32.
2. Upload the firmware with your local Wi-Fi credentials.
3. Ensure the ESP32 and computer are connected to the same network.
4. Start the Node.js backend.
5. Configure the ESP32 IP address in the frontend.
6. Start the React development server.
7. Open the dashboard in your browser.
8. Send custom messages or select a train to display its details on the OLED.

## Available Scripts

Run these commands from the project root:

```bash
npm run dev       # Start frontend development server
npm run build     # Build production frontend
npm run lint      # Run lint checks
npm run preview   # Preview production build
```

## Troubleshooting

**ESP32 connection failure**
- Verify Wi-Fi connectivity.
- Check the IP address in Serial Monitor.
- Update `ESP32_IP` in `src/services/esp32.js`.
- Ensure both devices are on the same network.

**Train information not loading**
- Ensure the backend is running on port 5000.
- Verify your RailRadar API key in `backend/.env`.
- Test `http://localhost:5000/api/trains/bhopal` directly.

**CORS errors**
- Verify that CORS middleware is enabled in the backend.
- Ensure the ESP32 firmware sends the required CORS headers.
- Run the frontend through Vite rather than opening the HTML file directly.

**OLED initialization failure**
- Check SDA and SCL connections.
- Verify the OLED I2C address is `0x3C`.
- Check power and ground connections.
- Inspect Serial Monitor for initialization errors.

## Security

- Never commit Wi-Fi credentials or API keys.
- Keep `firmware/secrets.h` and `backend/.env` out of Git.
- Use the provided example configuration files.
- Avoid exposing the ESP32 HTTP server to untrusted networks.
- The current implementation is designed for local network use, not unrestricted public deployment.

## Future Improvements

- Integrate ultrasonic and motion sensors.
- Display obstacle and motion alerts on the OLED.
- Add real-time sensor monitoring to the web dashboard.
- Improve message scheduling and notification handling.
- Add deployment-ready backend configuration.

---

**Developed by [Sohit Sahu](https://github.com/Sohit62664)**

[GitHub Repository](https://github.com/Sohit62664/esp32-train-dashboard)