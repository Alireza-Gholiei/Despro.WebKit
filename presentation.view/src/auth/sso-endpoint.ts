import { normalizeBaseUrl } from "../core/base-url.js";

/**
 * آدرس SSO بین همه‌ی پروژه‌ها مشترک است، پس به‌جای import از StaticsUrl پروژه، از env خوانده می‌شود:
 *   SSO_URL  (سمت سرور، اولویت دارد)  |  NEXT_PUBLIC_SSO_URL
 *   NEXT_PUBLIC_REFRESH_TOKEN_API     (پیش‌فرض: /v1/Auth/RefreshToken)
 */
export function getSsoUrl(): string {
	return normalizeBaseUrl(process.env.SSO_URL || process.env.NEXT_PUBLIC_SSO_URL);
}

export function getRefreshEndpoint(): string {
	const api = process.env.NEXT_PUBLIC_REFRESH_TOKEN_API || "/v1/Auth/RefreshToken";
	return `${getSsoUrl()}${api}`;
}
