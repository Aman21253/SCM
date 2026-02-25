const KEY = "scm_token";

export const auth = {
    getToken() {
        return localStorage.getItem(KEY);
    },
    setToken(token) {
        localStorage.setItem(KEY, token);
    },
    logout() {
        localStorage.removeItem(KEY);
    },
    isLoggedIn() {
        return !!localStorage.getItem(KEY);
    },
};