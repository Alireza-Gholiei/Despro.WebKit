/** URL پایه را trim می‌کند و `/` انتهایی را برمی‌دارد؛ مقدار خالی → "" */
export function normalizeBaseUrl(value?: string | null): string {
	return value?.trim().replace(/\/+$/, "") || "";
}
