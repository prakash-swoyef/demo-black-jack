import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, AppStateStatus } from "react-native";
import { io } from "socket.io-client";
import { WEBSOCKET_BASE_URL } from "../constants/api";

interface WinnerInfo {
    winnerUsername?: string;
    loserUsername?: string;
    message?: string;
}

export const useGameWebSocket = (channelId: string, userId: string | null) => {
    const [isConnected, setIsConnected] = useState(false);
    const [gameState, setGameState] = useState(null);
    const [error, setError] = useState<null | string>(null);
    const [logs, setLogs] = useState<string[]>([]);
    const [serverConnected, setServerConnected] = useState(false);
    const [winnerInfo, setWinnerInfo] = useState<WinnerInfo | null>(null);
    const socketRef = useRef<ReturnType<typeof io> | null>(null);
    const appStateRef = useRef<AppStateStatus>(AppState.currentState);

    const addLog = (logMessage: string) => {
        const timestamp = new Date().toLocaleTimeString();
        const fullMessage = `[${timestamp}] ${logMessage}`;
        setLogs((prevLogs) => [fullMessage, ...prevLogs]);
        // Print to console as well
        console.log(fullMessage);
    };

    const connectSocket = useCallback(() => {
        if (!channelId || !userId) {
            addLog("❌ Missing channelId or userId, cannot connect");
            return;
        }

        // Disconnect existing socket if any
        if (socketRef.current) {
            socketRef.current?.disconnect();
        }

        addLog(`🔗 Connecting to Socket.IO...`);
        const socket = io(WEBSOCKET_BASE_URL, {
            auth: { userId },
            transports: ["websocket"],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
        });
        socketRef.current = socket;

        socket.on("connect", () => {
            setIsConnected(true);
            setError(null);
            addLog("✅ Socket.IO connected");
            // Join the channel after connecting
            socket.emit("join-channel", { channelId, userId });
            addLog(
                `🎮 Sent join-channel: { channelId: ${channelId}, userId: ${userId} }`
            );
        });

        socket.on("connect_error", (err) => {
            setIsConnected(false);
            setError(err.message);
            addLog(`❌ Connection failed: ${err.message}`);
        });

        socket.on("disconnect", (reason) => {
            setIsConnected(false);
            addLog(`🔌 Disconnected: ${reason}`);
        });

        socket.on("reconnect", (attemptNumber) => {
            addLog(`🔄 Reconnected after ${attemptNumber} attempts`);
        });

        socket.on("reconnect_attempt", (attemptNumber) => {
            addLog(`🔄 Reconnection attempt ${attemptNumber}`);
        });

        socket.on("reconnect_error", (error) => {
            addLog(`❌ Reconnection failed: ${error.message}`);
        });

        socket.on("reconnect_failed", () => {
            addLog(`❌ All reconnection attempts failed`);
            setError("Failed to reconnect to server");
        });

        // Incoming game events
        socket.on("channelInfo", (data) => {
            // The backend sends { channelId, data: { ... } }, where data.gameState is the real game state
            addLog("📦 Game State: " + JSON.stringify(data.data));
            // Pass the full object, but mark the real game state for the controller
            console.log("==========Channel Info ====> ", data);
            setGameState(data.data);
            setServerConnected(true);
        });
        socket.on("private-message", (data) => {
            addLog("📩 " + data.message);

            // Capture winner and loser information if available
            if (data.winnerUsername || data.loserUsername) {
                setWinnerInfo({
                    winnerUsername: data.winnerUsername,
                    loserUsername: data.loserUsername,
                    message: data.message,
                });
                addLog(
                    `🏆 Winner: ${data.winnerUsername}, Loser: ${data.loserUsername}`
                );
            }
        });
        socket.on("user-joined", (data) => {
            addLog("📢 " + data.message);
        });
        socket.on("user-split", (data) => {
            console.log("user split ==> ", data);
            addLog("🔀 " + data.message);
        });
        socket.on("user-bet", (data) => {
            console.log("user bet ==> ", data);
            addLog("💸 " + data.message);
        });
        socket.on("error", (data) => {
            addLog("❌ " + data.message);
            console.log("From error ==============> ", data.message);
            setError(data.message);
        });
        socket.on("replaced-by-bot", () => {
            addLog("🤖 You were replaced by a bot");
        });

        // Catch-all logger for all events
        socket.onAny((event, ...args) => {
            addLog(`[SOCKET EVENT] ${event}: ${JSON.stringify(args)}`);
        });

        // Fallback: handle raw array messages (if backend sends them)
        socket.on("message", (msg) => {
            if (Array.isArray(msg) && typeof msg[0] === "string") {
                const [event, payload] = msg;
                if (event === "channelInfo") {
                    addLog(
                        "[RAW] 📦 Game State: " + JSON.stringify(payload.data)
                    );
                    setGameState(payload.data);
                    setServerConnected(true);
                } else if (event === "private-message") {
                    addLog("[RAW] 📩 " + payload.message);
                }
            }
        });

        return socket;
    }, [channelId, userId]);

    // Handle app state changes
    useEffect(() => {
        const handleAppStateChange = (nextAppState: AppStateStatus) => {
            if (
                appStateRef.current.match(/inactive|background/) &&
                nextAppState === "active"
            ) {
                addLog("📱 App returned to foreground, checking connection...");
                // Reconnect if disconnected
                if (!isConnected && socketRef.current) {
                    addLog("🔄 Attempting to reconnect...");
                    socketRef.current.connect();
                }
            }
            appStateRef.current = nextAppState;
        };

        const subscription = AppState.addEventListener(
            "change",
            handleAppStateChange
        );

        return () => subscription?.remove();
    }, [isConnected]);

    useEffect(() => {
        const socket = connectSocket();
        if (!socket) return;

        // Clean up on unmount
        return () => {
            addLog("🧹 Cleaning up Socket.IO connection.");
            if (socketRef.current) {
                socketRef.current.disconnect();
                socketRef.current = null;
            }
        };
    }, [connectSocket]);

    // Outgoing events
    const sendEvent = useCallback(
        (event: string, data = {}) => {
            const socket = socketRef.current;
            if (!socket || !isConnected) {
                const errorMsg =
                    "Cannot send event: Not connected to Socket.IO.";
                addLog(`🔴 ${errorMsg}`);
                setError(errorMsg);
                return;
            }
            let payload;
            if (event === "split") {
                payload = { userId }; // Only userId for split
            } else {
                payload = { userId, channelId, ...data };
            }
            addLog(`⬆️ Sending: ${event} ${JSON.stringify(payload)}`);
            socket.emit(event, payload);
        },
        [isConnected, userId, channelId]
    );

    // For joining game (not needed, but for API compatibility)
    const joinGame = useCallback(() => {
        sendEvent("join-channel", {});
    }, [sendEvent]);

    return {
        isConnected,
        gameState,
        error,
        sendEvent,
        logs,
        joinGame,
        serverConnected,
        winnerInfo,
    };
};
