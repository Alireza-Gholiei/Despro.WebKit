
/**
 * تبدیل تاریخ‌های .NET (Ticks) به Date جاوااسکریپت و بالعکس
 * در برخی پروژه‌ها برخی فیلدها (مثل ReferralDate، StartDateVacation و TrafficDate) به صورت long (Ticks) ذخیره می‌شوند
 * Ticks = تعداد بازه‌های 100 نانوثانیه از 0001/01/01 (بدون منطقه زمانی)
 */
const TICKS_AT_UNIX_EPOCH = 621355968000000000;
const TICKS_PER_MILLISECOND = 10000;
export const TICKS_PER_DAY = 864000000000;

/** Ticks → Date (زمان محلی، بدون اعمال اختلاف منطقه زمانی؛ مشابه new DateTime(ticks) در سی‌شارپ) */
export function ticksToDate(ticks?: number | null): Date | null {
	if (!ticks) return null;
	const utcMs = (ticks - TICKS_AT_UNIX_EPOCH) / TICKS_PER_MILLISECOND;
	const d = new Date(utcMs);
	return new Date(
		d.getUTCFullYear(),
		d.getUTCMonth(),
		d.getUTCDate(),
		d.getUTCHours(),
		d.getUTCMinutes(),
		d.getUTCSeconds(),
	);
}

/** Date → Ticks (بر اساس اجزای زمان محلی) */
export function dateToTicks(date?: Date | null): number {
	if (!date) return 0;
	const utcMs = Date.UTC(
		date.getFullYear(),
		date.getMonth(),
		date.getDate(),
		date.getHours(),
		date.getMinutes(),
		date.getSeconds(),
	);
	return utcMs * TICKS_PER_MILLISECOND + TICKS_AT_UNIX_EPOCH;
}

/** فقط بخش تاریخ (ساعت 00:00) به Ticks */
export function dateOnlyToTicks(date?: Date | null): number {
	if (!date) return 0;
	return dateToTicks(new Date(date.getFullYear(), date.getMonth(), date.getDate()));
}

/** رشته "HH:mm:ss" → Ticks مدت زمان */
export function timeStringToTicks(time?: string | null): number {
	if (!time) return 0;
	const [h = 0, m = 0, s = 0] = time.split(":").map((x) => Number(x) || 0);
	return ((h * 60 + m) * 60 + s) * 1000 * TICKS_PER_MILLISECOND;
}

const faDate = new Intl.DateTimeFormat("fa-IR", { year: "numeric", month: "2-digit", day: "2-digit" });
const faDateTime = new Intl.DateTimeFormat("fa-IR", {
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
	hour: "2-digit",
	minute: "2-digit",
	second: "2-digit",
	hour12: false,
});

export function formatPersianDate(value?: Date | string | number | null): string {
	if (value === null || value === undefined || value === "") return "";
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime()) || date.getFullYear() < 1000) return "";
	return faDate.format(date);
}

export function formatPersianDateTime(value?: Date | string | number | null): string {
	if (value === null || value === undefined || value === "") return "";
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime()) || date.getFullYear() < 1000) return "";
	return faDateTime.format(date);
}

export function formatTicksDate(ticks?: number | null): string {
	return formatPersianDate(ticksToDate(ticks));
}

export function formatTicksDateTime(ticks?: number | null): string {
	return formatPersianDateTime(ticksToDate(ticks));
}

