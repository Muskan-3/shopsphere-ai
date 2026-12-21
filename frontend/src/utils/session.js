// The logged-in session, kept in localStorage. The API checks the token on
// every request; these values only decide what the UI shows.
const KEYS = ["token", "userId", "role"];

export const saveSession = ({ token, user }) => {
    localStorage.setItem("token", token);
    localStorage.setItem("userId", user.id);
    localStorage.setItem("role", user.role);
};

export const clearSession = () => {
    KEYS.forEach((key) => localStorage.removeItem(key));
};

export const getToken = () => localStorage.getItem("token");

export const isAdmin = () =>
    Boolean(getToken()) && localStorage.getItem("role") === "admin";
