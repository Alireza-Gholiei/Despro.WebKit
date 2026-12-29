export class StaticFunctions {
	/**
	 * @deprecated نام این تابع برعکسه: وقتی مقدار **دارد** true برمی‌گرداند.
	 * از `StaticFunctions.hasValue` استفاده کن. رفتار قدیمی برای سازگاری حفظ شده.
	 */
	public static checkNullOrEmptyOrUndefined(obj: unknown): boolean {
		return StaticFunctions.hasValue(obj);
	}

	/** true اگر مقدار null / undefined / رشته‌ی خالی نباشد */
	public static hasValue(obj: unknown): boolean {
		return !(obj === null || obj === undefined || obj === "");
	}

	/**
	 * اعتبارسنجی کد ملی ایران.
	 * ورودی number هم پذیرفته می‌شود؛ صفرهای اول از دست‌رفته (مثلاً 12345678) تا ۱۰ رقم پر می‌شود.
	 * برای ورودی فرم حتماً string بده تا چیزی از دست نرود.
	 */
	public static CheckMeliCode(input: string | number): boolean {
		const code = typeof input === "number" ? String(input).padStart(10, "0") : String(input ?? "").trim();

		if (!/^\d{10}$/.test(code)) return false;
		if (/^(\d)\1{9}$/.test(code) || code === "0123456789") return false;

		const digits = code.split("").map(Number);
		const check = digits[9];
		let sum = 0;
		for (let i = 0; i < 9; i++) sum += digits[i] * (10 - i);

		const r = sum % 11;
		return r < 2 ? check === r : check === 11 - r;
	}

	public static slugify(text: string): string {
		if (!text) return "";

		return text
			.trim()
			.toLowerCase()
			.replace(/[\s_]+/g, "-")
			.replace(/[^\w\u0600-\u06FF\-]/g, "")
			.replace(/-+/g, "-")
			.replace(/^-+|-+$/g, "");
	}

	public static PadLeft(num: string, size: number, operator: string) {
		let s = num + "";
		while (s.length < size) {
			s = operator + s;
		}
		return s;
	}
}

export function restrict_special_char(event: any) {
	const k = event.charCode;

	return (
		(k >= 64 && k < 91) ||
		(k > 96 && k < 123) ||
		k === 8 ||
		k === 32 ||
		(k >= 48 && k <= 57) ||
		(k >= 1570 && k <= 1740) ||
		k === 46
	);
}

export function PipeDecimal(Event: number, PipeChar: string): number {
	return parseInt(Event.toString().split(PipeChar).join(""));
}
