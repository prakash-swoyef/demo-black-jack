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
    return data.results?.[0] || null;
}
