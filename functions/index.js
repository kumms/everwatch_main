// functions/index.js  (Firebase Functions v2 syntax)

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const { initializeApp } = require("firebase-admin/app");
const { getMessaging } = require("firebase-admin/messaging");

// Initialize Admin SDK once
initializeApp();

/**
 * sendSOSNotification (Callable)
 * Region: asia-south1 (Mumbai)
 * Behavior: sends a standard notification (badge) with title/body + data
 */
exports.sendSOSNotification = onCall({ region: "asia-south1" }, async (req) => {
  logger.info("=== Cloud Function Called (Callable) ===");
  const data = req.data || {};
  logger.info("Received data:", data);

  const token = (data.token || "").trim();
  if (!token) {
    logger.error("ERROR: No FCM token provided");
    throw new HttpsError("invalid-argument", "No FCM token provided");
  }

  // Standard "notification" payload (this is what makes Android show a normal badge)
  const message = {
    notification: {
      title: data.title || "🚨 SOS Alert",
      body: data.message || "Emergency alert",
    },
    data: {
      sos_status: data.sosStatus || "activated",
      type: "emergency_alert",
      lat: data.lat ? String(data.lat) : "",
      lng: data.lng ? String(data.lng) : "",
      personPhone: data.personPhone ? String(data.personPhone) : "",
    },
    token,
  };

  try {
    logger.info("Sending FCM message to token:", token.slice(0, 16) + "…");
    const response = await getMessaging().send(message);
    logger.info("✓ FCM Message sent successfully:", response);
    return { success: true, messageId: response };
  } catch (err) {
    logger.error("✗ Error in sendSOSNotification:", err.message);
    throw new HttpsError("internal", err.message);
  }
});
