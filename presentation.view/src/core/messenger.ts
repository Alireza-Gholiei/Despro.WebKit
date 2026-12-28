import { showConfirm, toast } from "./toast-api.js";

export class Messenger {
	static successAlert(message = "عملیات با موفقیت انجام شد.") {
		toast(message, "success");
	}

	static infoAlert(message: string) {
		toast(message, "info");
	}

	static errorMessage(message = "خطای ناشناخته در سیستم رخ داد") {
		toast(message, "error");
	}

	static confirmMessage(
		onConfirm: () => void | Promise<void>,
		onCancel?: () => void | Promise<void>,
		message = "از این عملیات اطمینان دارید؟",
	) {
		showConfirm({
			message,
			onConfirm,
			onCancel,
			ConfirmBtText: "تأیید",
			CancelBtText: "انصراف",
		});
	}

}
