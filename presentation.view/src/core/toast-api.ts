import type { ReactNode } from "react";

export type ToastType = "success" | "error" | "info";
export type ToastMessage = string | ReactNode;

export interface ConfirmOptions {
	message: ToastMessage;
	onConfirm: () => void;
	onCancel?: () => void;
	ConfirmBtText?: string;
	CancelBtText?: string;
}

interface QueuedToast {
	message: ToastMessage;
	type?: ToastType;
}

type ToastImpl = (msg: ToastMessage, type?: ToastType) => void;
type ConfirmImpl = (options: ConfirmOptions) => void;

declare global {
	interface Window {
		__TOAST_QUEUE__?: QueuedToast[];
		__TOAST_IMPL__?: ToastImpl;
		__CONFIRM_IMPL__?: ConfirmImpl;
	}
}

export function toast(message: ToastMessage, type: ToastType = "info") {
	if (typeof window === "undefined") return;

	if (window.__TOAST_IMPL__) {
		window.__TOAST_IMPL__(message, type);
	} else {
		window.__TOAST_QUEUE__ ??= [];
		window.__TOAST_QUEUE__.push({ message, type });
	}
}

/** ثبت پیاده‌سازی toast؛ تابع cleanup برمی‌گرداند */
export function registerToast(fn: ToastImpl): () => void {
	if (typeof window === "undefined") return () => {};

	window.__TOAST_IMPL__ = fn;

	if (window.__TOAST_QUEUE__?.length) {
		window.__TOAST_QUEUE__.forEach((t) => fn(t.message, t.type));
		window.__TOAST_QUEUE__ = [];
	}

	return () => {
		if (window.__TOAST_IMPL__ === fn) delete window.__TOAST_IMPL__;
	};
}

/** نمایش دیالوگ تأیید؛ اگر <ToastAndConfirm /> mount نشده باشد از window.confirm استفاده می‌شود */
export function showConfirm(options: ConfirmOptions) {
	if (typeof window === "undefined") return;

	if (window.__CONFIRM_IMPL__) {
		window.__CONFIRM_IMPL__(options);
		return;
	}

	const text = typeof options.message === "string" ? options.message : "از این عملیات اطمینان دارید؟";
	if (window.confirm(text)) options.onConfirm();
	else options.onCancel?.();
}

export function registerConfirm(fn: ConfirmImpl): () => void {
	if (typeof window === "undefined") return () => {};

	window.__CONFIRM_IMPL__ = fn;

	return () => {
		if (window.__CONFIRM_IMPL__ === fn) delete window.__CONFIRM_IMPL__;
	};
}
