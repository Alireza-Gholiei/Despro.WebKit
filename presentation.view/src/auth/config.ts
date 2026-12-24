
export const AUTH_COOKIES = {
    access: "AccessToken",
    refresh: "RefreshToken",
    role: "roleId",
} as const;

export const DEFAULT_REFRESH_EXPIRE_DAYS = 60;

const isProd = process.env.NODE_ENV === "production";

const base = {
    secure: isProd,
    sameSite: "lax" as const,
    path: "/",
};

export function daysFromNow(days: number): Date {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d;
}

// export const accessCookieOptions = (expires?: Date) => ({
//     ...base,
//     httpOnly: false,
//     expires,
// });

export const accessCookieOptions = (days?: number) => ({
    ...base,
    httpOnly: false,
    expires: daysFromNow(safeDays(days)),
});

const safeDays = (days?: number) => (days && days > 0 ? days : DEFAULT_REFRESH_EXPIRE_DAYS);

export const refreshCookieOptions = (days?: number) => ({
    ...base,
    httpOnly: true,
    expires: daysFromNow(safeDays(days)),
});

export const roleCookieOptions = (days?: number) => ({
    ...base,
    httpOnly: false,
    expires: daysFromNow(safeDays(days)),
});

export const expiredCookieOptions = { ...base, maxAge: 0 };

