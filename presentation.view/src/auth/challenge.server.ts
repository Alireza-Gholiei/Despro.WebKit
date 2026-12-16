import "server-only";
import { cookies } from "next/headers";

export type Challenge = { phone: string; expires: number; key: string };

/**
 * خواندن کوکی چالش OTP (JSON شامل phone / expires / key).
 * نام کوکی مختص پروژه است (در utilities_1: "storeVerify") پس از بیرون پاس داده می‌شود.
 */
export async function getChallenge(cookieName: string): Promise<Challenge | null> {
	const raw = (await cookies()).get(cookieName)?.value;
	if (!raw) return null;
	try {
		const data = JSON.parse(raw);
		if (typeof data.key !== "string" || !Number.isFinite(data.expires) || !/^09\d{9}$/.test(data.phone)) return null;
		return { phone: data.phone, expires: data.expires, key: data.key };
	} catch {
		return null;
	}
}
