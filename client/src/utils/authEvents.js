const listeners = new Set();

export function subscribe(callback) {
    listeners.add(callback);

    return () => listeners.delete(callback);
}

export function logoutEvent() {
    listeners.forEach((listener) => listener());
}