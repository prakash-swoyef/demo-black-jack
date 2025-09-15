import { findMatch } from "@/utils/api";
import { useRouter } from "expo-router";
import React from "react";
import { Text, TouchableOpacity, View } from "react-native";

function MatchMaking() {
    const router = useRouter();

    const handleFindingMatch = async () => {
        console.log("Finding match");
        const data = await findMatch("prakash gurung");
        console.log("Match making channel id ==> ", data);
        if (data?.channelId) {
            router.push({
                pathname: "/game",
                params: { channelId: data.channelId },
            });
        }
    };

    return (
        <View className="flex-1 bg-green-800">
            {/* Header */}
            <View className="flex-row items-center px-5 pt-5 pb-2.5">
                <TouchableOpacity onPress={() => router.back()} className="p-2">
                    <Text className="text-yellow-500 text-2xl font-bold">
                        ←
                    </Text>
                </TouchableOpacity>
                <Text className="flex-1 text-white text-xl font-bold text-center tracking-wide">
                    Matchmaking
                </Text>
                <View className="w-10" />
            </View>

            {/* Main Content */}
            <View className="flex-1 justify-center items-center px-5">
                {/* Showing Options */}
                <View className="w-full max-w-sm mx-auto">
                    {/* Find Match */}
                    <TouchableOpacity
                        className="flex-row items-center bg-white/10 rounded-2xl px-5 py-4 mb-4 border border-white/20 active:scale-95"
                        onPress={handleFindingMatch}
                        // disabled={!userId}
                    >
                        <View className="w-12 h-12 rounded-full bg-yellow-500/20 justify-center items-center mr-4">
                            <Text className="text-2xl">🎯</Text>
                        </View>
                        <View className=" ">
                            <Text className="text-white text-lg font-bold mb-0.5">
                                Find Match
                            </Text>
                            <Text className="text-gray-300 text-sm mb-0.5">
                                Join an existing game
                            </Text>
                            <Text className="text-green-400 text-base font-bold">
                                Free
                            </Text>
                        </View>
                    </TouchableOpacity>

                    {/* Create Channel */}
                    <TouchableOpacity
                        className={`relative flex-row items-center rounded-2xl px-5 py-4 mb-4 active:scale-95 bg-white/10 border border-white/20 `}
                        // ${
                        //     canCreateChannel
                        //         ? "bg-white/10 border border-white/20"
                        //         : "bg-white/5 border border-red-500 opacity-50"
                        // }
                        // onPress={onCreateChannel}
                        // disabled={!canCreateChannel}
                    >
                        <View className="w-12 h-12 rounded-full bg-yellow-500/20 justify-center items-center mr-4">
                            <Text className="text-2xl">🏠</Text>
                        </View>
                        <View className="flex-1">
                            <Text className="text-white text-lg font-bold mb-0.5">
                                Create Channel
                            </Text>
                            <Text className="text-gray-300 text-sm mb-0.5">
                                Start your own game
                            </Text>
                            <Text className="text-gray-400 text-sm">
                                Private game room for you and a friend. Costs 50
                                🟡.
                            </Text>
                        </View>
                        {/* {isCreatingChannel && (
                            <View className="absolute right-4 top-1/2 -mt-3">
                                <Text className="text-xl">⏳</Text>
                            </View>
                        )} */}
                    </TouchableOpacity>

                    {/* Join Custom Channel */}
                    <TouchableOpacity
                        className="flex-row items-center bg-white/10 rounded-2xl px-5 py-4 mb-2 border border-white/20 active:scale-95"
                        // onPress={onJoinCustomChannel}
                        // disabled={!userId}
                    >
                        <View className="w-12 h-12 rounded-full bg-yellow-500/20 justify-center items-center mr-4">
                            <Text className="text-2xl">🔗</Text>
                        </View>
                        <View className="flex-1">
                            <Text className="text-white text-lg font-bold mb-0.5">
                                Join Custom Channel
                            </Text>
                            <Text className="text-gray-300 text-sm mb-0.5">
                                Enter channel ID or paste link
                            </Text>
                            <Text className="text-green-400 text-base font-bold">
                                Free🆓
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Footer */}
            <View className="items-center pb-5">
                <View className="flex-row items-center bg-green-500/10 border border-green-500 rounded-full px-4 py-2">
                    <View className="w-2 h-2 bg-green-500 rounded-full mr-2" />
                    <Text className="text-white text-sm font-semibold">
                        {Math.floor(Math.random() * 500) + 200} online
                    </Text>
                </View>
            </View>
        </View>
    );
}

export default MatchMaking;
