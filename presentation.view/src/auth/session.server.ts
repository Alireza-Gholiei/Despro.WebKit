import "server-only";
import { getRefreshEndpoint, getSsoUrl } from "./sso-endpoint.js";
import { DEFAULT_REFRESH_EXPIRE_DAYS } from "./config.js";

export type RefreshedTokens = {
	TokenExpire: boolean;
	AccessToken: string;
	RefreshToken: string;
	ExpireRefreshToken: number
};

async function refresh(refreshToken: string, accessToken: string): Promise<RefreshedTokens | null> {
	if (!getSsoUrl()) return null;

	try {
		const response = await fetch(getRefreshEndpoint(), {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			cache: "no-store",
			redirect: "error",
			signal: AbortSignal.timeout(60_000),
			body: JSON.stringify({ AccessToken: accessToken, RefreshToken: refreshToken }),
		});

		if (!response.ok) return null;
		const body = await response.json();

		if (!body.IsSuccess) return null;

		const data = body?.Data;

		if (data?.TokenExpire)
			return {
				AccessToken: "",
				RefreshToken: "",
				ExpireRefreshToken: 0,
				TokenExpire: true,
			}

		if (!data?.AccessToken || !data.RefreshToken) return null;

		return {
			AccessToken: data.AccessToken,
			RefreshToken: data.RefreshToken,
			ExpireRefreshToken: data.ExpireRefreshToken ?? DEFAULT_REFRESH_EXPIRE_DAYS,
			TokenExpire: data.TokenExpire
		};
	} catch {
		return null;
	}
}

/** رفرش session با dedupe: چند درخواست هم‌زمان با یک refresh token فقط یک بار به SSO می‌روند */

const pending = new Map<string, Promise<RefreshedTokens | null>>();

export function refreshSession(token: string, accessToken: string): Promise<RefreshedTokens | null> {
	const running = pending.get(token);

	if (running) return running;

	const job = refresh(token, accessToken).finally(() => pending.delete(token));
	pending.set(token, job);

	return job;
}
