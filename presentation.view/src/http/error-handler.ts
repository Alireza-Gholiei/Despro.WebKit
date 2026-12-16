import axios from "axios";
import { Messenger } from "../core/messenger.js";

// ⚠️ در utilities_1 و utilities_2 این دو متن به‌صورت "????" ذخیره شده بود (encoding خراب).
// متن‌ها از نو نوشته شده؛ اگر متن اصلی را داری همین‌جا جایگزین کن.
const GENERIC = "خطای ناشناخته‌ای رخ داد";
const UNAUTHORIZED = "نشست شما منقضی شده است. لطفاً دوباره وارد شوید.";

const fromApiResult = (d: any): string[] => {
	if (!d || typeof d !== "object") return [];

	const msg = d.MetaData?.Message;
	if (typeof msg === "string" && msg) return [msg];

	if (Array.isArray(d.errors)) {
		return d.errors
			.map((x: any) => x?.description)
			.filter((x: unknown): x is string => typeof x === "string" && !!x);
	}

	if (d.errors && typeof d.errors === "object") {
		return Object.values(d.errors)
			.map((v: any) => (Array.isArray(v) ? v[0] : v))
			.filter((x): x is string => typeof x === "string" && !!x);
	}

	return [];
};

export const extractErrorMessages = (e: unknown): string[] => {
	if (e === "" || e === undefined || e === null) return [];

	if (axios.isAxiosError(e)) {
		const res = e.response;

		const fromBody = fromApiResult(res?.data);
		if (fromBody.length) return fromBody;

		if (typeof res?.data === "string") {
			const text = res.data.trim();
			if (text && text.length < 300 && !text.startsWith("<")) return [text];
		}

		if (res?.status === 401) return [UNAUTHORIZED];

		return [e.message || GENERIC];
	}

	const fromResult = fromApiResult(e);
	if (fromResult.length) return fromResult;

	if (e instanceof Error) return [e.message || GENERIC];

	return [GENERIC];
};

export const showMessages = (messages: string[]) => {
	// سمت سرور toast وجود ندارد؛ حداقل لاگ شود تا خطا بی‌صدا گم نشود
	if (typeof window === "undefined") {
		messages.forEach((m) => console.error("[web-kit]", m));
		return;
	}
	messages.forEach((m) => Messenger.errorMessage(m));
};

export const errorHandle = (e: unknown) => showMessages(extractErrorMessages(e));
