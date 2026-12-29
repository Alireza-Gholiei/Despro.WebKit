import { normalizeBaseUrl } from "../core/base-url.js";

export function getSsoUrl(): string {
	return normalizeBaseUrl(process.env.SSO_URL || process.env.NEXT_PUBLIC_SSO_URL);
}

export function getRefreshEndpoint(): string {
	const api = process.env.NEXT_PUBLIC_REFRESH_TOKEN_API || "/v1/Auth/RefreshToken";
	return `${getSsoUrl()}${api}`;
}
