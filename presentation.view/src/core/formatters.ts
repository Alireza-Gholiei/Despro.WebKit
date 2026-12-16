const persianDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

/** تبدیل ارقام لاتین به فارسی */
export function toPersianDigits(n: number | string | null | undefined): string {
	if (n === null || n === undefined) return "";
	return n.toString().replace(/[0-9]/g, (digit) => persianDigits[parseInt(digit, 10)]);
}

/** تبدیل ارقام فارسی/عربی به لاتین و حذف هر چیز غیر از رقم */
export function normalizeDigits(input: string | null | undefined): string {
	if (!input) return "";
	return input
		.replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
		.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
		.replace(/\D/g, "");
}

/** قیمت با جداکننده‌ی هزارگان فارسی و (اختیاری) پسوند «تومان»؛ مقدار گرد می‌شود */
export function formatToman(amount: number | null | undefined, withSuffix = true): string {
	if (amount === undefined || amount === null) return "۰";
	const formatted = Math.round(amount)
		.toLocaleString("en-US")
		.replace(/,/g, "٬")
		.replace(/[0-9]/g, (digit) => persianDigits[parseInt(digit, 10)]);
	return withSuffix ? `${formatted} تومان` : formatted;
}

/** مثل formatToman ولی بدون گرد کردن. برای سازگاری با Formatters.ts قدیمی نگه داشته شده. */
export function formatPrice(value?: number | null) {
	return `${Number(value || 0).toLocaleString("fa-IR")} تومان`;
}

export function formatNumber(value?: number | null) {
	return Number(value || 0).toLocaleString("fa-IR");
}

export function formatPercent(value?: number | null) {
	return `${Number(value || 0).toLocaleString("fa-IR", { maximumFractionDigits: 2 })}٪`;
}

export function formatCompactPrice(value?: number | null) {
	const amount = Number(value || 0);
	const fmt = (n: number) => n.toLocaleString("fa-IR", { maximumFractionDigits: 1 });

	if (amount >= 1_000_000_000) return `${fmt(amount / 1_000_000_000)}B`;
	if (amount >= 1_000_000) return `${fmt(amount / 1_000_000)}M`;
	if (amount >= 1_000) return `${fmt(amount / 1_000)}K`;

	return amount.toLocaleString("fa-IR");
}

/** تاریخ شمسی، مثلاً «۱۵ اسفند ۱۴۰۳» */
export function formatShamsiDate(value: Date | string | null | undefined, withTime = false): string {
	if (!value) return "—";
	const date = typeof value === "string" ? new Date(value) : value;
	if (Number.isNaN(date.getTime())) return "—";
	try {
		return new Intl.DateTimeFormat("fa-IR", {
			year: "numeric",
			month: "long",
			day: "numeric",
			...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
		}).format(date);
	} catch {
		return toPersianDigits(date.toLocaleDateString());
	}
}

/** کوتاه‌کردن متن (مثلاً meta description) بدون بریدن وسط کلمه */
export function truncate(text: string, max = 160): string {
	if (!text) return "";
	if (text.length <= max) return text;
	const cut = text.slice(0, max);
	return (cut.lastIndexOf(" ") > 0 ? cut.slice(0, cut.lastIndexOf(" ")) : cut) + "…";
}

/** شماره کارت به‌صورت «1234 - 5678 - ...» (با علامت LTR تا در RTL به‌هم نریزد) */
export const formatCardNumber = (cardNumber?: string | null) => {
	if (!cardNumber) return "";
	const clean = cardNumber.replace(/\D/g, "");
	const chunks = clean.match(/.{1,4}/g);
	if (!chunks) return "";
	return `\u200e${chunks.join(" - ")}`;
};
