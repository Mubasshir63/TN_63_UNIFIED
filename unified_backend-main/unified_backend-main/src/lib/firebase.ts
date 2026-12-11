import * as admin from "firebase-admin";
import * as fs from "fs";
import * as path from "path";

let serviceAccount;
if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
        serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    } catch (_error) {
        console.error("❌ Error parsing FIREBASE_SERVICE_ACCOUNT JSON. Please check your .env file.");
        console.error("Make sure the JSON is properly formatted and on a single line.");
        serviceAccount = null;
    }
} else {
    const serviceAccountPath = path.join(__dirname, "../../serviceAccountKey.json");
    if (fs.existsSync(serviceAccountPath)) {
        // eslint-disable-next-line @typescript-eslint/no-require-imports
        serviceAccount = require("../../serviceAccountKey.json");
    } else {
        console.warn("⚠️  Firebase service account key not found. Push notifications will not work.");
        serviceAccount = null;
    }
}

if (!admin.apps.length && serviceAccount) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: process.env.FIREBASE_PROJECT_ID,
    });
}

export const messaging: admin.messaging.Messaging | null = serviceAccount && admin.apps.length
    ? admin.messaging()
    : null;

export const subscribeToTopic = async (
    tokens: string[],
    topic: string
): Promise<void> => {
    if (!tokens.length || !messaging) return;
    try {
        await messaging.subscribeToTopic(tokens, topic);
        console.log(`Subscribed ${tokens.length} tokens to topic: ${topic}`);
    } catch (error) {
        console.error(`Error subscribing to topic ${topic}:`, error);
    }
};

export const unsubscribeFromTopic = async (
    tokens: string[],
    topic: string
): Promise<void> => {
    if (!tokens.length || !messaging) return;
    try {
        await messaging.unsubscribeFromTopic(tokens, topic);
        console.log(`Unsubscribed ${tokens.length} tokens from topic: ${topic}`);
    } catch (error) {
        console.error(`Error unsubscribing from topic ${topic}:`, error);
    }
};
