"use server";

import { cookies } from "next/headers";
import {
    AUTH_COOKIES,
    DEFAULT_REFRESH_EXPIRE_DAYS,
    accessCookieOptions,
    refreshCookieOptions,
    roleCookieOptions,
} from "./config.js";
import { getJwtExpiryAndRoleId } from "./jwt.service.js";
import { getRefreshEndpoint } from "./sso-endpoint.js";
import { errorHandle } from "../http/error-handler.js";

export async function setServerTokens(
    accessToken: string,
    refreshToken: string,
    refreshExpireDays: number = DEFAULT_REFRESH_EXPIRE_DAYS,
) {
    const { roleId } = getJwtExpiryAndRoleId(accessToken);
    const store = await cookies();

    store.set(AUTH_COOKIES.access, accessToken, accessCookieOptions(refreshExpireDays));
    store.set(
        AUTH_COOKIES.refresh,
        refreshToken,
        refreshCookieOptions(refreshExpireDays),
    );

    if (roleId) {
        store.set(AUTH_COOKIES.role, roleId, roleCookieOptions(refreshExpireDays));
    }
}

export async function getServerAccessToken(): Promise<string | null> {
    const store = await cookies();
    return store.get(AUTH_COOKIES.access)?.value ?? null;
}

/**
 * @deprecated هر export این فایل ("use server") یک Server Action عمومی است و از سمت کلاینت قابل فراخوانی است.
 * خواندن refresh token (که httpOnly است) از این مسیر اثر httpOnly را خنثی می‌کند.
 * در route handler / middleware مستقیماً از cookies() بخوان. در نسخه‌ی بعد حذف می‌شود.
 */
export async function getServerRefreshToken(): Promise<string | null> {
    const store = await cookies();
    return store.get(AUTH_COOKIES.refresh)?.value ?? null;
}

export async function clearServerTokens(): Promise<void> {
    const store = await cookies();
    for (const name of Object.values(AUTH_COOKIES)) {
        store.delete(name);
    }
}

const COOKIE_WRITE_PROBE = "__despro_cookie_probe";

async function canPersistCookies(): Promise<boolean> {
    try {
        const store = await cookies();
        store.set(COOKIE_WRITE_PROBE, "1", {
            path: "/",
            maxAge: 0,
            httpOnly: true,
            sameSite: "lax",
        });
        return true;
    } catch {
        return false;
    }
}

export async function getValidServerAccessToken(refreshToken: string): Promise<string | null> {
    try {
        const accessToken = await getServerAccessToken();
        if (!accessToken || !refreshToken) return null;

        if (!(await canPersistCookies())) return null;

        const r = await fetch(getRefreshEndpoint(), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ AccessToken: accessToken, RefreshToken: refreshToken }),
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(8000),
        });

        if (!r.ok) throw new Error(`Refresh failed: ${r.status}`);

        const data = (await r.json())?.Data;
        if (!data || data.TokenExpire || !data.AccessToken || !data.RefreshToken) return null;

        await setServerTokens(
            data.AccessToken,
            data.RefreshToken,
            data.ExpireRefreshToken ?? data.RefreshTokenExpire ?? DEFAULT_REFRESH_EXPIRE_DAYS,
        );

        return data.AccessToken;
    } catch (e) {
        errorHandle(e);
    }

    return null;
}

export async function isServerLogin(): Promise<boolean> {
    const accessToken = await getServerAccessToken();
    const refreshToken = await getServerRefreshToken();
    return !!(accessToken || refreshToken);
}

export async function getServerRoleId(): Promise<string | null> {
    const store = await cookies();
    return store.get(AUTH_COOKIES.role)?.value ?? null;
}

export async function setServerRoleId(roleId: string): Promise<void> {
    const store = await cookies();
    store.set(AUTH_COOKIES.role, roleId, roleCookieOptions(DEFAULT_REFRESH_EXPIRE_DAYS));
}
