
"use client";

import Cookies from "js-cookie";
import { AUTH_COOKIES, DEFAULT_REFRESH_EXPIRE_DAYS } from "./config.js";
import { errorHandle } from "../http/error-handler.js";
import { getJwtExpiryAndRoleId } from "./jwt.service.js";

const EXPIRY_SKEW_MS = 30_000;

type RefreshResponse = {
	IsSuccess?: boolean;
	AccessToken?: string;
	TokenExpire: boolean;
};

export class ClientTokenService {
	static getAccessToken(): string | null {
		return Cookies.get(AUTH_COOKIES.access) ?? null;
	}

	static isAccessTokenValid(): boolean {
		const token = this.getAccessToken();
		if (!token) return false;

		const { exp } = getJwtExpiryAndRoleId(token);
		return !!exp && exp.getTime() - EXPIRY_SKEW_MS > Date.now();
	}

	static getRoleId(): string | null {
		return Cookies.get(AUTH_COOKIES.role) ?? null;
	}

	static setRoleId(roleId: string) {
		Cookies.set(AUTH_COOKIES.role, roleId, {
			secure: process.env.NODE_ENV === "production",
			sameSite: "lax",
			expires: DEFAULT_REFRESH_EXPIRE_DAYS,
			path: "/",
		});
	}

	static async clearTokens(): Promise<void> {
		try {
			await fetch("/api/auth/logout", { method: "POST" });
		} catch (e) {
			errorHandle(e);
		}
	}

	static getValidAccessToken(): Promise<string | null> {
		if (this.isAccessTokenValid())
			return Promise.resolve(this.getAccessToken());
		return this.refreshNow();
	}

	private static refreshPromise: Promise<string | null> | null = null;

	static refreshNow(): Promise<string | null> {
		if (!this.refreshPromise) {
			this.refreshPromise = this.refresh().finally(() => {
				this.refreshPromise = null;
			});
		}
		return this.refreshPromise;
	}

	private static async refresh(): Promise<string | null> {
		try {
			const res = await fetch("/api/auth/refresh", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				cache: "no-store",
				credentials: "same-origin",
			});

			// 401 یعنی نشست منقضی شده و route handler کوکی‌ها را پاک کرده است
			if (res.status === 401) {
				await this.clearTokens();
				return null;
			}

			if (!res.ok) {
				return null;
			}

			const data: RefreshResponse | undefined = await res?.json();

			if (data?.TokenExpire) {
				await this.clearTokens();
				return null;
			}

			if (!data?.IsSuccess || !data?.AccessToken) {
				return null;
			}

			return data.AccessToken;
		} catch (e) {
			errorHandle(e);
			return null;
		}
	}

	static async isLogin(): Promise<boolean> {
		return !!(await this.getValidAccessToken());
	}
}
