import { useEffect, useState } from "react";

import { getHealthStatus } from "../api/healthApi.js";

function BackendStatus() {
    const [status, setStatus] = useState("checking");
    const [message, setMessage] = useState("");

    useEffect(() => {
        async function checkBackend() {
            try {
                const data = await getHealthStatus();

                setStatus(data.status);
                setMessage(data.message);
            } catch (error) {
                setStatus("error");
                setMessage(error.message);
            }
        }

        checkBackend();
    }, []);

    if (status === "checking") {
        return <p>Checking backend connection...</p>;
    }

    if (status === "error") {
        return <p>Backend unavailable: {message}</p>;
    }

    return <p>Backend connected: {message}</p>;
}

export default BackendStatus;
