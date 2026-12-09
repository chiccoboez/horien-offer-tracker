const KEY = "horien-access";
/** Frontend-only access gate requested by the owner; not a security boundary. */
export const checkCredentials = (username: string, password: string) => username.trim() === "Admin" && password === "Admin";
export const isUnlocked = () => typeof window !== "undefined" && window.localStorage.getItem(KEY) === "1";
export const unlock = () => window.localStorage.setItem(KEY, "1");
export const lock = () => window.localStorage.removeItem(KEY);
