const DEFAULT_REDIRECT = "/dashboard";

// Where to send a user after they sign in: the ?next= path they were bounced
// from, if it is a same-site relative path (guards against open redirects).
export const getPostLoginRedirect = (): string => {
    if (typeof window === "undefined") {
        return DEFAULT_REDIRECT;
    }

    const next = new URLSearchParams(window.location.search).get("next");

    return next && next.startsWith("/") && !next.startsWith("//")
        ? next
        : DEFAULT_REDIRECT;
};
