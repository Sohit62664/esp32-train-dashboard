
const BACKEND_URL = "http://localhost:5000";

export async function getBhopalTrains() {
    const response = await fetch(
        `${BACKEND_URL}/api/trains/bhopal`
    );

    if (!response.ok) {
        throw new Error(
            `Train API failed: ${response.status}`
        );
    }

    return await response.json();
}

