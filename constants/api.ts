export const API_BASE_URL =
    process.env.EXPO_PUBLIC_API_URL || "https://blackjack.swoyeflabs.com";

export const API_ENDPOINTS = {
    MATCHMAKING: `${API_BASE_URL}/api/create-channel`,
};

export const WEBSOCKET_BASE_URL =
    process.env.EXPO_PUBLIC_API_URL?.replace("http", "ws") ||
    "wss://blackjack.swoyeflabs.com";

export const STORAGE_KEYS = {
    USER_ID: "userId",
    DEVICE_ID: "deviceId",
    LAST_CONNECTED_CHANNEL: "lastConnectedChannel",
};
