// CardGame.tsx
import React, { useEffect, useState } from "react";
import {
    Dimensions,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";

const { width, height } = Dimensions.get("window");

// --- Anchor positions for players (center of hand)
const playerAnchors = [
    { x: width / 2, y: 80 }, // top
    { x: 80, y: height / 2 }, // left
    { x: width - 80, y: height / 2 }, // right
    { x: width / 2, y: height - 120 }, // bottom (active player)
];

type CardProps = {
    index: number; // global card index
    cardIndex: number; // index within player's hand
    playerIndex: number;
};

const Card = ({ index, cardIndex, playerIndex }: CardProps) => {
    const startX = width / 2 - 20;
    const startY = height / 2 - 40;

    const x = useSharedValue(startX);
    const y = useSharedValue(startY);
    const rotate = useSharedValue("0deg");

    // spacing between cards
    const offset = 30;

    // base target
    let targetX = playerAnchors[playerIndex].x;
    let targetY = playerAnchors[playerIndex].y;

    if (playerIndex === 0 || playerIndex === 3) {
        // top & bottom → horizontal spread
        targetX += (cardIndex - 2) * offset;
    } else {
        // left & right → vertical spread
        targetY += (cardIndex - 2) * offset;
    }

    // fan effect for bottom player
    if (playerIndex === 3) {
        const angleStep = 8; // degrees between each card
        const centerOffset = (cardIndex - 2) * offset;
        rotate.value = withTiming(`${(cardIndex - 2) * angleStep}deg`);
        targetY += Math.abs(centerOffset) * 0.2; // small curve
    }

    useEffect(() => {
        x.value = withTiming(targetX - 20);
        y.value = withTiming(targetY - 40);
    }, []);

    const style = useAnimatedStyle(() => ({
        transform: [
            { translateX: x.value },
            { translateY: y.value },
            { rotate: rotate.value },
        ],
    }));

    return (
        <Animated.View style={[styles.card, style]}>
            <Text style={styles.cardText}>{index + 1}</Text>
        </Animated.View>
    );
};

export default function CardGame() {
    const [cards, setCards] = useState<
        { id: number; playerIndex: number; cardIndex: number }[]
    >([]);
    const [turn, setTurn] = useState(0);
    const [cardCount, setCardCount] = useState(0);

    const dealCard = () => {
        const playerIndex = turn % 4;
        const cardsForPlayer = cards.filter(
            (c) => c.playerIndex === playerIndex
        );
        const newCard = {
            id: cardCount,
            playerIndex,
            cardIndex: cardsForPlayer.length,
        };

        setCards((prev) => [...prev, newCard]);
        setCardCount((c) => c + 1);
        setTurn((t) => t + 1);
    };

    return (
        <View style={styles.container}>
            {/* Deck */}
            <View style={styles.deck}>
                <Text style={{ color: "white" }}>Deck</Text>
            </View>

            {/* Cards */}
            {cards.map((c, i) => (
                <Card
                    key={c.id}
                    index={i}
                    cardIndex={c.cardIndex}
                    playerIndex={c.playerIndex}
                />
            ))}

            {/* Button */}
            <TouchableOpacity style={styles.button} onPress={dealCard}>
                <Text style={styles.buttonText}>Deal Card</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#0f172a",
    },
    deck: {
        position: "absolute",
        top: height / 2 - 40,
        left: width / 2 - 25,
        width: 50,
        height: 80,
        backgroundColor: "#1e293b",
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
    },
    card: {
        position: "absolute",
        width: 50,
        height: 80,
        backgroundColor: "#e11d48",
        borderRadius: 8,
        alignItems: "center",
        justifyContent: "center",
    },
    cardText: {
        color: "white",
        fontWeight: "bold",
    },
    button: {
        position: "absolute",
        bottom: 40,
        backgroundColor: "#22c55e",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 8,
    },
    buttonText: {
        color: "white",
        fontWeight: "bold",
        fontSize: 16,
    },
});
