// PlayerCircle.tsx
import React, {
    forwardRef,
    useImperativeHandle,
    useRef,
    useState,
    useEffect,
} from "react";
import { Dimensions, StyleSheet, Text, View } from "react-native";
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withDelay,
    withTiming,
} from "react-native-reanimated";

interface PlayerCircleProps {
    numberOfPlayers: number;
    myPlayerId: number;
    cardsPerPlayer: number;
    cards: string[][];
    incomingCards?: { playerIdx: number; cardIdx: number }[]; // dynamic cards from parent/socket
}

const { width, height } = Dimensions.get("window");
const radius = Math.min(width, height) / 3;
const centerX = width / 2;
const centerY = height / 2;

/** --- Card component types --- */
type CardHandle = {
    animateTo: (x: number, y: number, delayMs?: number) => void;
};

interface CardProps {
    initialX: number;
    initialY: number;
    label: string;
    width: number;
    height: number;
    rotate: string;
}

/** --- Card component --- */
const Card = forwardRef<CardHandle, CardProps>(
    ({ initialX, initialY, label, width, height, rotate }, ref) => {
        const x = useSharedValue(initialX);
        const y = useSharedValue(initialY);
        const opacity = useSharedValue(0);
        const scale = useSharedValue(0.5);

        const animatedStyle = useAnimatedStyle(() => ({
            position: "absolute",
            left: x.value,
            top: y.value,
            opacity: opacity.value,
            transform: [{ scale: scale.value }, { rotate }],
        }));

        const animateTo = (tx: number, ty: number, delayMs: number = 0) => {
            x.value = withDelay(delayMs, withTiming(tx, { duration: 500 }));
            y.value = withDelay(delayMs, withTiming(ty, { duration: 500 }));
            opacity.value = withDelay(
                delayMs,
                withTiming(1, { duration: 500 })
            );
            scale.value = withDelay(delayMs, withTiming(1, { duration: 500 }));
        };

        useImperativeHandle(ref, () => ({ animateTo }), []);

        return (
            <Animated.View
                style={[animatedStyle, styles.card, { width, height }]}
            >
                <Text style={styles.cardText}>{label}</Text>
            </Animated.View>
        );
    }
);

Card.displayName = "Card";

const PlayerCircle: React.FC<PlayerCircleProps> = ({
    numberOfPlayers,
    myPlayerId,
    cardsPerPlayer,
    cards,
    incomingCards = [],
}) => {
    const [cardsThrown, setCardsThrown] = useState(
        Array(numberOfPlayers).fill(0)
    );

    const baseAngle = Math.PI / 2;
    const angleStep = (2 * Math.PI) / numberOfPlayers;

    // Player positions
    const players = Array.from({ length: numberOfPlayers }, (_, index) => {
        const relativeIndex =
            (index - (myPlayerId - 1) + numberOfPlayers) % numberOfPlayers;
        const angle = baseAngle + angleStep * relativeIndex;
        const x = centerX + radius * Math.cos(angle);
        const y = centerY + radius * Math.sin(angle);
        return { id: index + 1, x, y };
    });

    // Card refs: 2D array
    const cardRefs = useRef<CardHandle[][]>(
        Array.from(
            { length: numberOfPlayers },
            () => Array.from({ length: cardsPerPlayer * 2 }, () => null as any) // double size to handle extra cards dynamically
        )
    );

    // Get card style based on player position
    const getCardStyle = (player: { x: number; y: number }) => {
        const dx = player.x - centerX;
        const dy = player.y - centerY;
        const playerPos =
            Math.abs(dx) > Math.abs(dy)
                ? dx < 0
                    ? "left"
                    : "right"
                : dy < 0
                  ? "top"
                  : "bottom";

        if (playerPos === "top" || playerPos === "bottom")
            return { width: 50, height: 70, rotate: "0deg" };
        if (playerPos === "left")
            return { width: 40, height: 60, rotate: "90deg" };
        return { width: 40, height: 60, rotate: "-90deg" };
    };

    /** 🔹 Animate incoming cards (initial or from socket) */
    useEffect(() => {
        let delay = 0;

        incomingCards.forEach(({ playerIdx, cardIdx }) => {
            const player = players[playerIdx];
            const handle = cardRefs.current[playerIdx][cardIdx];
            if (!handle) return; // Card not ready yet

            // Compute target positions for alignment
            const dx = player.x - centerX;
            const dy = player.y - centerY;
            const playerPos =
                Math.abs(dx) > Math.abs(dy)
                    ? dx < 0
                        ? "left"
                        : "right"
                    : dy < 0
                      ? "top"
                      : "bottom";

            let targetX = player.x;
            let targetY = player.y;

            if (playerPos === "top" || playerPos === "bottom") {
                targetX =
                    player.x - ((cardsPerPlayer - 1) * 30) / 2 + cardIdx * 30;
                targetY = player.y;
            } else {
                targetY =
                    player.y - ((cardsPerPlayer - 1) * 20) / 2 + cardIdx * 20;
            }

            handle.animateTo(targetX, targetY, delay);

            // Update cardsThrown only if this cardIdx is higher than previous
            setCardsThrown((prev) => {
                const updated = [...prev];
                updated[playerIdx] = Math.max(prev[playerIdx], cardIdx + 1);
                return updated;
            });

            delay += 200; // sequential delay for smooth animation
        });
    }, [incomingCards]);

    return (
        <View style={styles.container}>
            {/* Deck */}
            <View
                style={[styles.deck, { left: centerX - 30, top: centerY - 45 }]}
            >
                <Text style={styles.deckText}>Deck</Text>
            </View>

            {/* Players */}
            {players.map((player) => {
                const isMe = player.id === myPlayerId;
                return (
                    <View
                        key={player.id}
                        style={[
                            styles.player,
                            {
                                left: player.x - (isMe ? 60 : 40),
                                top: player.y - (isMe ? 60 : 40),
                                width: isMe ? 120 : 80,
                                height: isMe ? 120 : 80,
                                borderRadius: isMe ? 60 : 40,
                                backgroundColor: isMe ? "#3b82f6" : "#4ade80",
                            },
                        ]}
                    >
                        <Text style={styles.text}>
                            {isMe ? "Me" : `P${player.id}`}
                        </Text>
                    </View>
                );
            })}

            {/* Cards */}
            {players.map((player, playerIdx) =>
                cards[playerIdx].map((label, cardIdx) => {
                    const { width, height, rotate } = getCardStyle(player);
                    return (
                        <Card
                            key={`${playerIdx}-${cardIdx}`}
                            ref={(el) =>
                                (cardRefs.current[playerIdx][cardIdx] =
                                    el as unknown as CardHandle)
                            }
                            initialX={centerX - 25}
                            initialY={centerY - 35}
                            label={label}
                            width={width}
                            height={height}
                            rotate={rotate}
                        />
                    );
                })
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#0a0a0a" },
    deck: {
        position: "absolute",
        width: 60,
        height: 90,
        backgroundColor: "#facc15",
        borderRadius: 6,
        justifyContent: "center",
        alignItems: "center",
    },
    deckText: { color: "#000", fontWeight: "bold" },
    player: {
        position: "absolute",
        justifyContent: "center",
        alignItems: "center",
    },
    text: { color: "white", fontWeight: "bold", fontSize: 18 },
    card: {
        backgroundColor: "#fff",
        borderRadius: 6,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
    },
    cardText: { fontWeight: "bold", fontSize: 16 },
});

export default PlayerCircle;
