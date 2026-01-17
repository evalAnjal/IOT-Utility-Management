#include <WiFi.h>
#include <HTTPClient.h>


const char* WIFI_SSID = "kalikakirana";
const char* WIFI_PASS = "buwabuwa12";


const char* CONTROL_URL = "http://192.168.1.112:3001/api/control";
const char* USAGE_URL   = "http://192.168.1.112:3001/api/usage";


#define RELAY1 32
#define RELAY2 12
#define RELAY3 13
#define RELAY4 14

// ================= POWER (WATTS AT 12V) =================
const float POWER1 = 0.424;
const float POWER2 = 0.277;
const float POWER3 = 0.436;
const float POWER4 = 0.576;

// ================= RELAY STATE =================
bool r1On = false;
bool r2On = false;
bool r3On = false;
bool r4On = false;

unsigned long r1Last = 0;
unsigned long r2Last = 0;
unsigned long r3Last = 0;
unsigned long r4Last = 0;

double r1Sec = 0;
double r2Sec = 0;
double r3Sec = 0;
double r4Sec = 0;

// ================= ENERGY SNAPSHOT =================
double lastE1 = 0;
double lastE2 = 0;
double lastE3 = 0;
double lastE4 = 0;

// ================= TIMING =================
unsigned long lastControlPoll = 0;
unsigned long lastUsageSend   = 0;

const unsigned long CONTROL_INTERVAL = 2000;
const unsigned long USAGE_INTERVAL   = 60000;

// =====================================================

void setup() {
  Serial.begin(9600);

  pinMode(RELAY1, OUTPUT);
  pinMode(RELAY2, OUTPUT);
  pinMode(RELAY3, OUTPUT);
  pinMode(RELAY4, OUTPUT);

  // Relays OFF (ACTIVE LOW)
  digitalWrite(RELAY1, HIGH);
  digitalWrite(RELAY2, HIGH);
  digitalWrite(RELAY3, HIGH);
  digitalWrite(RELAY4, HIGH);

  WiFi.begin(WIFI_SSID, WIFI_PASS);
  Serial.print("Connecting to WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi connected");
  Serial.println(WiFi.localIP());
}

// =====================================================

void loop() {
  unsigned long now = millis();

  if (now - lastControlPoll >= CONTROL_INTERVAL) {
    lastControlPoll = now;
    pollControl();
  }

  if (now - lastUsageSend >= USAGE_INTERVAL) {
    lastUsageSend = now;
    sendUsage();
  }
}

// =====================================================
// ================= CONTROL ============================

void pollControl() {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.setTimeout(1000); // IMPORTANT: prevent blocking
  http.begin(CONTROL_URL);
  http.addHeader("Content-Type", "application/json");

  int code = http.POST("{}");
  if (code != 200) {
    Serial.println("Control fetch failed");
    http.end();
    return;
  }

  String payload = http.getString();
  http.end();

  Serial.print("CONTROL: ");
  Serial.println(payload);

  bool c1 = payload.indexOf("\"relay1\":true") != -1;
  bool c2 = payload.indexOf("\"relay2\":true") != -1;
  bool c3 = payload.indexOf("\"relay3\":true") != -1;
  bool c4 = payload.indexOf("\"relay4\":true") != -1;

  applyRelay(c1, RELAY1, r1On, r1Last, r1Sec);
  applyRelay(c2, RELAY2, r2On, r2Last, r2Sec);
  applyRelay(c3, RELAY3, r3On, r3Last, r3Sec);
  applyRelay(c4, RELAY4, r4On, r4Last, r4Sec);
}

// =====================================================
// ================= RELAY LOGIC ========================

void applyRelay(bool shouldOn,
                int pin,
                bool &state,
                unsigned long &last,
                double &sec) {

  if (shouldOn && !state) {
    state = true;
    last = millis();
    digitalWrite(pin, LOW);   // ACTIVE LOW → ON
  }

  if (!shouldOn && state) {
    sec += (millis() - last) / 1000.0;
    state = false;
    digitalWrite(pin, HIGH);  // OFF
  }
}

// =====================================================
// ================= USAGE SEND =========================

void sendUsage() {
  if (WiFi.status() != WL_CONNECTED) return;

  // If relay is still ON, close the running interval
  if (r1On) { r1Sec += (millis() - r1Last) / 1000.0; r1Last = millis(); }
  if (r2On) { r2Sec += (millis() - r2Last) / 1000.0; r2Last = millis(); }
  if (r3On) { r3Sec += (millis() - r3Last) / 1000.0; r3Last = millis(); }
  if (r4On) { r4Sec += (millis() - r4Last) / 1000.0; r4Last = millis(); }

  // Energy for THIS minute (1 simulated day)
  double e1 = POWER1 * r1Sec / 3600.0;
  double e2 = POWER2 * r2Sec / 3600.0;
  double e3 = POWER3 * r3Sec / 3600.0;
  double e4 = POWER4 * r4Sec / 3600.0;

  HTTPClient http;
  http.begin(USAGE_URL);
  http.addHeader("Content-Type", "application/json");

  String json =
    "{"
    "\"deviceId\":\"mini-house-01\","
    "\"l1\":" + String(e1, 6) + ","
    "\"l2\":" + String(e2, 6) + ","
    "\"l3\":" + String(e3, 6) + ","
    "\"l4\":" + String(e4, 6) +
    "}";

  int code = http.POST(json);
  Serial.print("DAY SENT (1 min): ");
  Serial.println(code);

  http.end();

  // ===== RESET FOR NEXT DAY =====
  r1Sec = 0;
  r2Sec = 0;
  r3Sec = 0;
  r4Sec = 0;
}
