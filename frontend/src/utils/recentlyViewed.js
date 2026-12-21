// Ids of the last products opened on this device, newest first
export const VIEWED_KEY = "recentlyViewed";
const MAX_VIEWED = 10;

export const getViewed = () => {
    try {
        const ids = JSON.parse(localStorage.getItem(VIEWED_KEY));
        return Array.isArray(ids) ? ids : [];
    } catch {
        return [];
    }
};

export const addViewed = (id) => {
    const ids = [id, ...getViewed().filter((other) => other !== id)];
    localStorage.setItem(VIEWED_KEY, JSON.stringify(ids.slice(0, MAX_VIEWED)));
};
