import { DraggableGrid } from "@/components/DraggableReorderGrid";
import React, { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
function Test() {
    const [data, setData] = useState([
        { name: "1", key: "one" },
        { name: "2", key: "two" },
        { name: "3", key: "three" },
        { name: "4", key: "four" },
        { name: "5", key: "five" },
        { name: "6", key: "six" },
        { name: "7", key: "seven" },
        { name: "8", key: "eight" },
        { name: "9", key: "night" },
        { name: "0", key: "zero" },
    ]);

    const render_item = (item: { name: string; key: string }) => {
        return (
            <View style={styles.item} key={item.key}>
                <Text style={styles.item_text}>{item.name}</Text>
            </View>
        );
    };
    // return react-native-draggable-grid;
    return (
        <View style={styles.container}>
            <View style={styles.wrapper}>
                <DraggableGrid
                    numColumns={4}
                    renderItem={render_item}
                    data={data}
                    onDragRelease={(data) => {
                        setData(data); // need reset the props data sort after drag release
                    }}
                    delayLongPress={10}
                    style={{ backgroundColor: "red" }}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    button: {
        width: 150,
        height: 100,
        backgroundColor: "blue",
    },
    container: {
        // paddingTop: 100,
        width: "100%",
        height: "100%",
        justifyContent: "center",
        // flex: 1,
    },
    wrapper: {
        backgroundColor: "red",
        padding: 10,
    },
    item: {
        width: 100,
        height: 100,
        borderRadius: 8,
        backgroundColor: "red",
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "black",
    },
    item_text: {
        fontSize: 40,
        color: "#FFFFFF",
    },
});
export default Test;
