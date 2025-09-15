import PlayerCircle from "@/components/CardGame3";
import React, { useState } from "react";
import { Button } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
function AnimationDemo() {
    const numberOfPlayers = 4;
    const cardsPerPlayer = 5;

    // All cards for all players (can be dynamic or pre-generated)
    const allCards = Array.from({ length: numberOfPlayers }, (_, pIdx) =>
        Array.from(
            { length: cardsPerPlayer },
            (_, cIdx) => `C${pIdx + 1}-${cIdx + 1}`
        )
    );

    // This state drives the cards that need to be animated next
    const [incomingCards, setIncomingCards] = useState<
        { playerIdx: number; cardIdx: number }[]
    >([]);

    // Example: deal one card to player 2, card index 3
    const dealSingleCard = () => {
        setIncomingCards([{ playerIdx: 1, cardIdx: 5 }]);
    };

    /** 🔹 Deal all 5 cards to each player in rounds */
    const dealAllInitialCards = () => {
        const newIncomingCards: { playerIdx: number; cardIdx: number }[] = [];

        for (let round = 0; round < cardsPerPlayer; round++) {
            for (let playerIdx = 0; playerIdx < numberOfPlayers; playerIdx++) {
                newIncomingCards.push({ playerIdx, cardIdx: round });
            }
        }

        setIncomingCards(newIncomingCards);
    };
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            {/* <CardGame /> */}
            {/* <CardDealingAnimation /> */}
            <PlayerCircle
                numberOfPlayers={numberOfPlayers}
                myPlayerId={1}
                cardsPerPlayer={cardsPerPlayer}
                cards={allCards}
                incomingCards={incomingCards} // pass dynamic cards to deal
            />

            <Button title="Deal Single Card" onPress={dealSingleCard} />
            <Button title="Deal Multiple Cards" onPress={dealAllInitialCards} />
        </GestureHandlerRootView>
    );
}

export default AnimationDemo;
