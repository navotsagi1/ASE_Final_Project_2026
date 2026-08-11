// +=============== Registration ===============+
export async function registerUser(userData) {
    const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Registration failed");
    }

    return data;
}




// +=============== Log In ===============+
export async function loginUser(credentials) {
    const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Login failed");
    }

    return data;
}




// +=============== Log Out ===============+
export async function logoutUser() {
    const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
    });

    if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Logout failed");
    }
}





// +=============== Current User ===============+
export async function getCurrentUser() {
    const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
    });

    if (response.status === 401) {
        return null;
    }

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to restore session");
    }

    return data;
}