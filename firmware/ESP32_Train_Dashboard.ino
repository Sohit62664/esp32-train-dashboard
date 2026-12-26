
#include <WiFi.h>
#include <WebServer.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <ArduinoJson.h>

// ========== WIFI CONFIGURATION ==========
#include "secrets.h"
// ========== OLED CONFIGURATION ==========
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1
#define OLED_ADDRESS 0x3C


Adafruit_SSD1306 display(
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  &Wire,
  OLED_RESET
);

// ========== BUTTON CONFIGURATION ==========
#define BUTTON_PIN 18

// ========== WEB SERVER ==========
WebServer server(80);

// ========== MESSAGE VARIABLES ==========
String previousMessage = "Welcome!";
String currentMessage = "ESP32 Ready";

bool showPrevious = false;

int lastButtonState = HIGH;
unsigned long lastDebounceTime = 0;
const unsigned long debounceDelay = 50;

// ========== OLED DISPLAY ==========
void displayMessage(String message) {
  display.clearDisplay();

  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);

  display.println("ESP32 MESSAGE");
  display.println("----------------");

  display.setTextSize(1);
  display.setCursor(0, 20);
  display.println(message);

  display.display();
}

// ========== CORS HEADERS ==========
void addCORSHeaders() {
  server.sendHeader("Access-Control-Allow-Origin", "*");
  server.sendHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS"
  );
  server.sendHeader(
    "Access-Control-Allow-Headers",
    "Content-Type"
  );
}

// ========== OPTIONS REQUEST ==========
void handleOptions() {
  addCORSHeaders();
  server.send(204);
}

// ========== API: RECEIVE MESSAGE ==========
void handleApiMessage() {

  addCORSHeaders();

  String body = server.arg("plain");

  JsonDocument doc;

  DeserializationError error = deserializeJson(doc, body);

  if (error || !doc["message"].is<String>()) {
    server.send(
      400,
      "application/json",
      "{\"success\":false,\"error\":\"Invalid JSON or missing message\"}"
    );
    return;
  }

  String newMessage = doc["message"].as<String>();
  newMessage.trim();

  if (newMessage.length() == 0) {
    server.send(
      400,
      "application/json",
      "{\"success\":false,\"error\":\"Message cannot be empty\"}"
    );
    return;
  }

  if (newMessage.length() > 100) {
    server.send(
      400,
      "application/json",
      "{\"success\":false,\"error\":\"Message too long (max 100 characters)\"}"
    );
    return;
  }

  // Store the messages
  previousMessage = currentMessage;
  currentMessage = newMessage;

  // Show the latest message
  showPrevious = false;
  displayMessage(currentMessage);

  Serial.println("New message received:");
  Serial.println(currentMessage);

  server.send(
    200,
    "application/json",
    "{\"success\":true,\"message\":\"Message received\"}"
  );
}

// ========== OLD WEB ROUTE ==========
void handleRoot() {
  server.send(
    200,
    "text/plain",
    "ESP32 Message Display is Running!"
  );
}

// ========== OLD SEND ROUTE (OPTIONAL) ==========
void handleOldSend() {
  if (!server.hasArg("msg")) {
    server.send(400, "text/plain", "Missing message");
    return;
  }

  String newMessage = server.arg("msg");

  previousMessage = currentMessage;
  currentMessage = newMessage;

  showPrevious = false;
  displayMessage(currentMessage);

  server.send(200, "text/plain", "Message updated");
}

// ========== BUTTON HANDLING ==========
void handleButton() {

  int reading = digitalRead(BUTTON_PIN);

  if (reading != lastButtonState) {
    lastDebounceTime = millis();
  }

  if ((millis() - lastDebounceTime) > debounceDelay) {

    static int buttonState = HIGH;

    if (reading != buttonState) {
      buttonState = reading;

      if (buttonState == LOW) {

        showPrevious = !showPrevious;

        if (showPrevious) {
          displayMessage(previousMessage);
        } else {
          displayMessage(currentMessage);
        }
      }
    }
  }

  lastButtonState = reading;
}

// ========== SETUP ==========
void setup() {

  Serial.begin(115200);

  pinMode(BUTTON_PIN, INPUT_PULLUP);

  // Initialize OLED
  Wire.begin(21, 22);

  if (!display.begin(
        SSD1306_SWITCHCAPVCC,
        OLED_ADDRESS
      )) {
    Serial.println("OLED initialization failed!");
    while (true);
  }

  display.clearDisplay();
  display.display();

  displayMessage("Connecting WiFi...");

  // Connect WiFi
  WiFi.begin(ssid, password);

  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi Connected!");
  Serial.print("ESP32 IP: ");
  Serial.println(WiFi.localIP());

  displayMessage("WiFi Connected!");

  // Register API routes
  server.on("/", HTTP_GET, handleRoot);

  server.on(
    "/api/messages",
    HTTP_POST,
    handleApiMessage
  );

  server.on(
    "/api/messages",
    HTTP_OPTIONS,
    handleOptions
  );

  server.on("/send", HTTP_GET, handleOldSend);

  // Start server
  server.begin();

  Serial.println("HTTP Server Started!");
}

// ========== LOOP ==========
void loop() {

  server.handleClient();

  handleButton();
}
