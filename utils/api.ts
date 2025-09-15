import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

export async function findMatch(userId: string) {
    const res = await fetch(
        `${process.env.EXPO_PUBLIC_API_URL || "https://blackjack.swoyeflabs.com"}/api/create-channel`,
        {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ users: [{ userId }] }),
        }
    );
    const data = await res.json();
    console.log("Data from create-channel ==> ", data);
    console.log("Data from create-channel data.data ==> ", data.results[0]);
    return data.results[0] || null;
}

export async function createUser() {
    try {
        const deviceinfo = Platform.OS + " " + (Platform.Version || "unknown");
        console.log("Device Info ==> ", deviceinfo);
        const res = await fetch(
            `${process.env.EXPO_PUBLIC_API_URL || "https://blackjack.swoyeflabs.com"}/api/leaderboard/user`,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    deviceinfo,
                    deviceid: "prakash",
                }),
            }
        );
        const data = await res.json();
        console.log("newly created User ==> ", data);
        if (data.userid) {
            await AsyncStorage.setItem("blackjackUserId", data.userid);
            let username = "prakash";
            await AsyncStorage.setItem("blackjackUsername", username.trim());
            return data.userid;
        }
        return null;
    } catch (err) {
        console.error("Error creating user:", err);
        return null;
    }
}

export async function clearStoredUserId() {
    try {
        await AsyncStorage.removeItem("blackjackUserId");
        await AsyncStorage.removeItem("blackjackUsername");
        console.log("USer id is cleard");
        return true;
    } catch (err) {
        console.error("Error clearing stored user ID:", err);
        return false;
    }
}

export async function regenerateUserId() {
    try {
        await clearStoredUserId();
        console.log("User ID regenarated");
        return await createUser();
    } catch (err) {
        console.error("Error regenerating user ID:", err);
        return null;
    }
}

export async function getStoredUserId() {
    return await AsyncStorage.getItem("blackjackUserId");
}
