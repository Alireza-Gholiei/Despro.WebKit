import "server-only";
import { getRefreshEndpoint, getSsoUrl } from "./sso-endpoint.js";
import { DEFAULT_REFRESH_EXPIRE_DAYS } from "./config.js";

export type RefreshedTokens = {
	TokenExpire: boolean;
	AccessToken: string;
	RefreshToken: string;
	ExpireRefreshToken: number;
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
			};

		if (!data?.AccessToken || !data.RefreshToken) return null;

		return {
			AccessToken: data.AccessToken,
			RefreshToken: data.RefreshToken,
			ExpireRefreshToken: data.ExpireRefreshToken ?? DEFAULT_REFRESH_EXPIRE_DAYS,
			TokenExpire: data.TokenExpire,
		};
	} catch {
		return null;
	}
}

type RefreshState = {
	pending: Map<string, Promise<RefreshedTokens | null>>;
	recent: Map<string, { result: RefreshedTokens; expiresAt: number }>;
};

const globalState = globalThis as typeof globalThis & { __desproWebKitRefresh?: RefreshState };
const state: RefreshState = (globalState.__desproWebKitRefresh ??= {
	pending: new Map(),
	recent: new Map(),
});

const RECENT_TTL_MS = 60_000;

function pruneRecent(now: number) {
	for (const [token, entry] of state.recent) {
		if (entry.expiresAt <= now) state.recent.delete(token);
	}
}

export function refreshSession(token: string, accessToken: string): Promise<RefreshedTokens | null> {
	const now = Date.now();

	const cached = state.recent.get(token);
	if (cached) {
		if (cached.expiresAt > now) return Promise.resolve(cached.result);
		state.recent.delete(token);
	}

	const running = state.pending.get(token);
	if (running) return running;

	const job = refresh(token, accessToken)
		.then((result) => {
			if (result && !result.TokenExpire) {
				pruneRecent(now);
				state.recent.set(token, { result, expiresAt: Date.now() + RECENT_TTL_MS });
			}
			return result;
		})
		.finally(() => state.pending.delete(token));

	state.pending.set(token, job);

	return job;
}
