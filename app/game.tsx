import { useUserId } from "@/context/userContext";
import { useGameWebSocket } from "@/hooks/useGameWebSocket";
import { useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import { Text } from "react-native";

function GameScreen() {
    const { channelId } = useLocalSearchParams();
    const [balance, updateBalance] = useState<number>(100);
    const { userId } = useUserId();

    console.log("Channel id ==> ", channelId, " User ID ==> ", userId);
    const { gameState, winnerInfo, error } = useGameWebSocket(
        channelId as string,
        userId
    );
    console.log("This is the real game state ==> ", gameState);

    if (error) {
        // return <p>{erro}</p>;
    }
    return <Text>GameScreen</Text>;
}

export default GameScreen;
