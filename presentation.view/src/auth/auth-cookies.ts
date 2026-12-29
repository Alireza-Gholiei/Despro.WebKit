
import "server-only";

import type { NextResponse } from "next/server";

import {
    AUTH_COOKIES,
    accessCookieOptions,
    expiredCookieOptions,
    refreshCookieOptions,
    roleCookieOptions,
} from "./config.js";
import { getJwtExpiryAndRoleId } from "./jwt.service.js";

export { AUTH_COOKIES };

export function setAuthCookies(
    res: NextResponse,
    accessToken: string,
    refreshToken: string,
    refreshTokenExpireDays: number,
) {
    const { roleId } = getJwtExpiryAndRoleId(accessToken);

    res.cookies.set(AUTH_COOKIES.access, accessToken, accessCookieOptions(refreshTokenExpireDays));
    res.cookies.set(
        AUTH_COOKIES.refresh,
        refreshToken,
        refreshCookieOptions(refreshTokenExpireDays),
    );

    if (roleId) {
        res.cookies.set(
            AUTH_COOKIES.role,
            roleId,
            roleCookieOptions(refreshTokenExpireDays),
        );
    } else {
        res.cookies.set(AUTH_COOKIES.role, "", expiredCookieOptions);
    }
}

export function clearAuthCookies(res: NextResponse) {
    for (const name of Object.values(AUTH_COOKIES)) {
        res.cookies.set(name, "", expiredCookieOptions);
    }
}

