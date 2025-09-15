import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { createContext, useContext, useEffect, useState } from "react";
import {
    clearStoredUserId,
    createUser,
    getStoredUserId,
    regenerateUserId,
} from "../utils/api";

type UserState = {
    userId: string | null;
    isLoading: boolean;
    error: string | null;
    preventAutoCreation: boolean;
    needsUsername: boolean;
    showLoginModal: boolean;
};

const UserContext = createContext<
    | (UserState & {
          refreshUserId: () => Promise<string | null>;
          regenerateUserId: () => Promise<string | null>;
          clearUserId: () => Promise<void>;
          setupUserId: () => Promise<void>;
      })
    | null
>(null);

export function UserProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<UserState>({
        userId: null,
        isLoading: true,
        error: null,
        preventAutoCreation: false,
        needsUsername: false,
        showLoginModal: false,
    });

    const refreshUserId = async () => {
        try {
            const storedUserId = await getStoredUserId();
            console.log(
                "[UserContext] Refreshed user ID from storage:",
                storedUserId
            );
            setState((prev) => ({
                ...prev,
                userId: storedUserId,
                error: null,
            }));
            return storedUserId;
        } catch (err) {
            console.error("[UserContext] Error refreshing user ID:", err);
            setState((prev) => ({
                ...prev,
                error: err instanceof Error ? err.message : String(err),
            }));
            return null;
        }
    };

    const regenerateUserIdInContext = async () => {
        try {
            setState((prev) => ({ ...prev, isLoading: true, error: null }));
            console.log("[UserContext] Regenerating user ID...");

            const newUserId = await regenerateUserId();
            console.log("[UserContext] New user ID generated:", newUserId);

            if (newUserId) {
                setState((prev) => ({
                    ...prev,
                    userId: newUserId,
                    isLoading: false,
                    error: null,
                    preventAutoCreation: false,
                    needsUsername: false,
                    showLoginModal: false,
                }));
                return newUserId;
            } else {
                setState((prev) => ({
                    ...prev,
                    isLoading: false,
                    error: "Failed to regenerate user ID",
                    showLoginModal: true,
                }));
                return null;
            }
        } catch (err) {
            console.error("[UserContext] Error regenerating user ID:", err);
            setState((prev) => ({
                ...prev,
                isLoading: false,
                error: err.message,
            }));
            return null;
        }
    };

    const clearUserIdInContext = async () => {
        try {
            console.log("[UserContext] Clearing user ID...");
            await clearStoredUserId();
            setState((prev) => ({
                ...prev,
                userId: null,
                isLoading: false,
                error: null,
                preventAutoCreation: true,
                needsUsername: false,
                showLoginModal: true,
            }));
        } catch (err) {
            console.error("[UserContext] Error clearing user ID:", err);
            setState((prev) => ({ ...prev, error: err.message }));
        }
    };

    const setupUserId = async () => {
        try {
            setState((prev) => ({ ...prev, isLoading: true, error: null }));

            let storedUserId = await getStoredUserId();
            console.log("Stored user id ==> ", storedUserId);
            if (!storedUserId) {
                storedUserId = await createUser();
                console.log("Stored user id 2 ==> ", storedUserId);
            }
            const storedUsername =
                await AsyncStorage.getItem("blackjackUsername");
            console.log("[UserContext] Stored user ID found:", storedUserId);
            console.log("[UserContext] Stored username found:", storedUsername);

            if (storedUserId) {
                // User ID exists, check if username exists
                if (storedUsername) {
                    // Both user ID and username exist - user is fully logged in
                    setState((prev) => ({
                        ...prev,
                        userId: storedUserId,
                        isLoading: false,
                        error: null,
                        preventAutoCreation: false,
                        needsUsername: false,
                        showLoginModal: false,
                    }));
                    return;
                } else {
                    // User ID exists but no username - need to ask for username
                    console.log(
                        "[UserContext] User ID exists but no username, waiting for username input..."
                    );
                    setState((prev) => ({
                        ...prev,
                        userId: storedUserId,
                        isLoading: false,
                        error: null,
                        preventAutoCreation: true,
                        needsUsername: true,
                        showLoginModal: true,
                    }));
                    return;
                }
            }

            // No user ID - wait for manual login
            console.log(
                "[UserContext] No stored user ID, waiting for manual login..."
            );
            setState((prev) => ({
                ...prev,
                userId: null,
                isLoading: false,
                error: null,
                preventAutoCreation: true,
                needsUsername: false,
                showLoginModal: true,
            }));
        } catch (err) {
            console.error("[UserContext] Error setting up user ID:", err);
            setState((prev) => ({
                ...prev,
                userId: null,
                isLoading: false,
                error: err.message,
                needsUsername: false,
                showLoginModal: true,
            }));
        }
    };

    useEffect(() => {
        setupUserId();
    }, []);

    const contextValue = {
        ...state,
        refreshUserId,
        regenerateUserId: regenerateUserIdInContext,
        clearUserId: clearUserIdInContext,
        setupUserId,
    };

    return (
        <UserContext.Provider value={contextValue}>
            {children}
        </UserContext.Provider>
    );
}

export function useUserId() {
    const context = useContext(UserContext);
    if (context === null) {
        throw new Error("useUserId must be used within a UserProvider");
    }
    return context;
}
