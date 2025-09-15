import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import Animated from "react-native-reanimated";

function HomeScreen() {
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const router = useRouter();

    const handleOfflinePlay = () => {
        router.push("/test");
    };

    const handleLeaderBoard = () => {
        router.push("/test2");
    };

    const handlePlayNow = async () => {
        try {
            setIsLoading(true);
            setError(null);

            // if (!userId) {
            //     setError("User ID not found. Please wait for initialization.");
            //     return;
            // }

            // console.log("[Home] Using user ID for matchmaking:", userId);
            router.push("/matchmaking");
        } catch (err) {
            // setError(err.message);
            console.log(
                "=============== Error from handlePlay now : ============== "
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View className="flex-1 bg-[#003300] relative">
            {/* Top Row: Settings, Refresh, and Coins */}
            <View className="flex-row justify-between items-center mt-6 mx-4 z-10">
                <View className="flex-row items-center space-x-2">
                    <TouchableOpacity
                        // onPress={() => setShowSettingsModal(true)}
                        className="w-10 h-10 rounded-full bg-black/20 items-center justify-center"
                    >
                        <Text className="text-[20px] text-[#FFD700]">⚙</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                        // onPress={handleClearAllData}
                        className="w-10 h-10 rounded-full bg-black/20 items-center justify-center"
                    >
                        <Text className="text-[20px] text-[#FFD700]">🔄</Text>
                    </TouchableOpacity>
                </View>

                {/* Enhanced Online Gold Coins Display */}
                <Animated.View>
                    <TouchableOpacity
                        // onPress={() => router.push("/cash")}
                        className={`flex-row items-center px-4 py-2 rounded-xl border-2 border-[#F7CC00] bg-gradient-to-r from-[#F7CC00]/20 to-[#F7CC00]/10 shadow-lg `}
                        activeOpacity={0.8}
                    >
                        <View className="flex-row items-center">
                            <Text className="text-[#F7CC00] text-lg mr-2">
                                {"🟡"}
                            </Text>
                            <View>
                                <Text className="text-[#F7CC00] font-bold text-lg tracking-wider">
                                    🟡
                                </Text>
                                <Text className="text-[#F7CC00]/70 text-xs text-center">
                                    Tap to Manage
                                </Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                </Animated.View>
            </View>

            {/* title */}
            <Animated.View
                className="mt-8 mb-12 items-center z-10"
                // style={headerGlowStyle}
            >
                <Text className="text-[#FFD700] font-black text-4xl tracking-[0.2em] drop-shadow-lg mb-1">
                    BLACKJACK
                </Text>
                <Text className="text-[#FFD700] font-black text-4xl tracking-[0.2em] drop-shadow-lg">
                    ROYALE
                </Text>
            </Animated.View>

            {/* Main Buttons */}
            <View className="mx-4 mb-8 z-10">
                {/* Play Online */}
                <Animated.View
                    // style={{ transform: [{ scale: cardPulseAnim }] }}
                    className="mb-6"
                >
                    <TouchableOpacity
                        onPress={handlePlayNow}
                        // disabled={showLoading || !userId}
                        className={`flex-row items-center rounded-2xl border-2 border-[#4A7C59] bg-[#1A4A1A] shadow-lg px-6 py-6 `}
                        activeOpacity={0.8}
                    >
                        <View className="w-12 h-12 rounded-full bg-[#0A2A0A] items-center justify-center mr-4">
                            <Text className="text-2xl text-[#FFD700]">👥</Text>
                        </View>
                        <View className="flex-1">
                            <Text className="text-white font-bold text-lg mb-1">
                                Play Online
                            </Text>
                            <Text className="text-white/80 text-sm">
                                Multiplayer-complete with real players
                            </Text>
                        </View>
                        {/* {showLoading && (
                            <ActivityIndicator size="small" color="#FFD700" />
                        )} */}
                    </TouchableOpacity>
                </Animated.View>

                {/* Offline Play */}
                <TouchableOpacity
                    onPress={handleOfflinePlay}
                    className="flex-row items-center rounded-2xl border-2 border-[#4A7C59] bg-[#1A4A1A] shadow-lg px-6 py-6"
                    activeOpacity={0.8}
                >
                    <View className="w-12 h-12 rounded-full bg-[#0A2A0A] items-center justify-center mr-4">
                        <Text className="text-2xl text-[#FFD700]">👤</Text>
                    </View>
                    <View className="flex-1">
                        <Text className="text-white font-bold text-lg mb-1">
                            Offline play
                        </Text>
                        <Text className="text-white/80 text-sm">
                            Play with bots-No internet required
                        </Text>
                    </View>
                </TouchableOpacity>

                {/* Leaderboard Button */}
                <TouchableOpacity
                    // onPress={() => router.push("/leaderboard")}
                    className="flex-row items-center rounded-2xl border-2 border-[#FFD700] bg-[#FFD700]/10 shadow-lg px-6 py-5 mt-4"
                    activeOpacity={0.8}
                    onPress={handleLeaderBoard}
                >
                    <View className="w-12 h-12 rounded-full bg-[#FFD700]/20 items-center justify-center mr-4">
                        <Text className="text-2xl text-[#FFD700]">🏆</Text>
                    </View>
                    <View className="flex-1">
                        <Text className="text-[#FFD700] font-bold text-lg mb-1">
                            Leaderboard
                        </Text>
                        <Text className="text-[#FFD700]/80 text-sm">
                            See the top players
                        </Text>
                    </View>
                </TouchableOpacity>

                {/* Profile Button */}
                <TouchableOpacity
                    // onPress={() => setShowProfileModal(true)}
                    className="flex-row items-center rounded-2xl border-2 border-[#4A7C59] bg-[#1A4A1A] shadow-lg px-6 py-5 mt-4"
                    activeOpacity={0.8}
                >
                    <View className="w-12 h-12 rounded-full bg-[#FFD700]/20 items-center justify-center mr-4">
                        <Text className="text-2xl text-[#FFD700]">👤</Text>
                    </View>
                    <View className="flex-1">
                        <Text className="text-[#FFD700] font-bold text-lg mb-1">
                            Profile & Stats
                        </Text>
                        <Text className="text-[#FFD700]/80 text-sm">
                            View your stats and log out
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>
        </View>
    );
}

export default HomeScreen;
