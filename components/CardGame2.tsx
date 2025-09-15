import React, { useState } from "react";
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    runOnJS,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");
const CARD_WIDTH = 90;
const CARD_HEIGHT = 84;
const DECK_SIZE = 52;

const CardDealingAnimation = () => {
    const [dealingInProgress, setDealingInProgress] = useState(false);
    const [round, setRound] = useState(0);

    // Define 4 players positioned around the table
    const players = [
        {
            id: 0,
            name: "You",
            x: width / 2 - CARD_WIDTH / 2,
            y: height - 200,
            isActive: true,
        },
        {
            id: 1,
            name: "Player 2",
            x: width - 150,
            y: height / 2 - CARD_HEIGHT / 2,
            isActive: false,
        },
        {
            id: 2,
            name: "Player 3",
            x: width / 2 - CARD_WIDTH / 2,
            y: 100,
            isActive: false,
        },
        {
            id: 3,
            name: "Player 4",
            x: 50,
            y: height / 2 - CARD_HEIGHT / 2,
            isActive: false,
        },
    ];

    // Deck position (center of screen)
    const deckX = width / 2 - CARD_WIDTH / 2;
    const deckY = height / 2 - CARD_HEIGHT / 2;
    console.log("height ==> ", height);
    console.log("width ==> ", width);
    console.log("deck X ==> ", deckX);
    console.log("deck Y ==> ", deckY);

    // Create animated values for each card (up to 13 cards per player for a full deal)
    const cardAnimations = [];

    for (let playerIndex = 0; playerIndex < 4; playerIndex++) {
        cardAnimations[playerIndex] = [];
        for (let cardIndex = 0; cardIndex < 13; cardIndex++) {
            cardAnimations[playerIndex][cardIndex] = {
                x: useSharedValue(deckX),
                y: useSharedValue(deckY),
                opacity: useSharedValue(0),
                scale: useSharedValue(0.8),
                rotation: useSharedValue(Math.random() * 10 - 5), // Slight random rotation
            };
        }
    }

    console.log("Card animations data ==> ", cardAnimations);

    const distributeCards = () => {
        if (dealingInProgress) return;

        setDealingInProgress(true);

        // Reset all cards to deck position
        cardAnimations.forEach((playerCards, playerIndex) => {
            playerCards.forEach((card, cardIndex) => {
                card.x.value = deckX;
                card.y.value = deckY;
                card.opacity.value = 0;
                card.scale.value = 0.8;
            });
        });

        // Deal cards one by one to each player
        let cardCount = 0;
        const cardsPerPlayer = 5; // Deal 5 cards per player

        const dealNextCard = () => {
            if (cardCount >= cardsPerPlayer * 4) {
                runOnJS(setDealingInProgress)(false);
                runOnJS(setRound)(round + 1);
                return;
            }

            const currentRound = Math.floor(cardCount / 4);
            const playerIndex = cardCount % 4;
            const targetPlayer = players[playerIndex];
            const card = cardAnimations[playerIndex][currentRound];

            // Show the card
            card.opacity.value = withTiming(1, { duration: 200 });
            card.scale.value = withTiming(1, { duration: 200 });

            // Animate to player position with a slight delay
            // card.x.value = withDelay(
            //     100,
            //     withTiming(
            //         targetPlayer.x + currentRound * 15, // Offset cards slightly
            //         { duration: 800 }
            //     )
            // );
            card.x.value = withTiming(
                targetPlayer.x + currentRound * 15, // Offset cards slightly
                { duration: 800 }
            );

            console.log("x value ==> ", targetPlayer.x + currentRound * 15);
            console.log("y value ==> ", targetPlayer.y + currentRound * 2);

            card.y.value = withTiming(
                targetPlayer.y + currentRound * 2,
                { duration: 800 },
                (finished) => {
                    if (finished) {
                        // Deal next card after animation completes
                        runOnJS(setTimeout)(dealNextCard, 150);
                    }
                }
            );

            cardCount++;
        };

        // Start dealing
        setTimeout(dealNextCard, 200);
    };

    const resetCards = () => {
        if (dealingInProgress) return;

        // Reset all animations
        cardAnimations.forEach((playerCards) => {
            playerCards.forEach((card) => {
                card.x.value = withTiming(deckX, { duration: 500 });
                card.y.value = withTiming(deckY, { duration: 500 });
                card.opacity.value = withTiming(0, { duration: 500 });
                card.scale.value = withTiming(0.8, { duration: 500 });
            });
        });

        setRound(0);
    };

    const renderCard = (playerIndex, cardIndex) => {
        const card = cardAnimations[playerIndex][cardIndex]; // a single card object

        const animatedStyle = useAnimatedStyle(() => ({
            transform: [
                { translateX: card.x.value },
                { translateY: card.y.value },
                { scale: card.scale.value },
                { rotate: `${card.rotation.value}deg` },
            ],
            opacity: card.opacity.value,
        }));

        return (
            <Animated.View
                key={`card-${playerIndex}-${cardIndex}`}
                style={[styles.card, animatedStyle]}
            >
                <Text style={styles.cardText}>♠</Text>
            </Animated.View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Render all cards */}
            {cardAnimations.map((playerCards, playerIndex) =>
                playerCards.map((_, cardIndex) =>
                    renderCard(playerIndex, cardIndex)
                )
            )}

            {/* Deck */}
            <View style={[styles.deck, { left: deckX, top: deckY }]}>
                <Text style={styles.deckText}>🂠</Text>
            </View>

            {/* Player positions */}
            {players.map((player) => (
                <View
                    key={player.id}
                    style={[
                        styles.playerArea,
                        {
                            left: player.x - 40,
                            top: player.y - 20,
                            backgroundColor: player.isActive
                                ? "#4CAF50"
                                : "#2196F3",
                        },
                    ]}
                >
                    <Text style={styles.playerText}>{player.name}</Text>
                </View>
            ))}

            {/* Control buttons */}
            <View style={styles.buttonContainer}>
                <TouchableOpacity
                    style={[
                        styles.button,
                        dealingInProgress && styles.buttonDisabled,
                    ]}
                    onPress={distributeCards}
                    disabled={dealingInProgress}
                >
                    <Text style={styles.buttonText}>
                        {dealingInProgress ? "Dealing..." : "Distribute Cards"}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[
                        styles.button,
                        styles.resetButton,
                        dealingInProgress && styles.buttonDisabled,
                    ]}
                    onPress={resetCards}
                    disabled={dealingInProgress}
                >
                    <Text style={styles.buttonText}>Reset</Text>
                </TouchableOpacity>
            </View>

            {/* Round indicator */}
            <View style={styles.roundIndicator}>
                <Text style={styles.roundText}>Round: {round}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0F5132",
        position: "relative",
    },
    card: {
        position: "absolute",
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        backgroundColor: "#fff",
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#ddd",
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    cardText: {
        fontSize: 24,
        color: "#000",
    },
    deck: {
        position: "absolute",
        width: CARD_WIDTH,
        height: CARD_HEIGHT,
        backgroundColor: "#8B4513",
        borderRadius: 8,
        borderWidth: 2,
        borderColor: "#654321",
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
    },
    deckText: {
        fontSize: 30,
        color: "#fff",
    },
    playerArea: {
        position: "absolute",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 15,
        minWidth: 80,
        alignItems: "center",
    },
    playerText: {
        color: "#fff",
        fontSize: 12,
        fontWeight: "bold",
    },
    buttonContainer: {
        position: "absolute",
        bottom: 50,
        left: 0,
        right: 0,
        flexDirection: "row",
        justifyContent: "center",
        gap: 20,
    },
    button: {
        backgroundColor: "#FF9800",
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 25,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    resetButton: {
        backgroundColor: "#f44336",
    },
    buttonDisabled: {
        backgroundColor: "#666",
        opacity: 0.6,
    },
    buttonText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
    roundIndicator: {
        position: "absolute",
        top: 50,
        right: 20,
        backgroundColor: "rgba(0,0,0,0.7)",
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 20,
    },
    roundText: {
        color: "#fff",
        fontSize: 16,
        fontWeight: "bold",
    },
});

export default CardDealingAnimation;
