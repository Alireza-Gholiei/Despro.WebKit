
import { getJwtExpiryAndRoleId, getUserDetail, getUserId } from "./jwt.service.js";
import { AUTH_COOKIES, DEFAULT_REFRESH_EXPIRE_DAYS } from "./config.js";
import { ClientTokenService } from "./token.client.js";
import {
	clearServerTokens,
	getServerAccessToken,
	getServerRefreshToken,
	getServerRoleId,
	getValidServerAccessToken,
	isServerLogin,
	setServerRoleId,
	setServerTokens,
} from "./token.server.js";

const isClient = () => typeof window !== "undefined";

export class TokenService {
	static AccessTokenKey: string = AUTH_COOKIES.access;
	static RefreshTokenKey: string = AUTH_COOKIES.refresh;
	static RoleIdKey: string = AUTH_COOKIES.role;
	static RefreshTokenExpire: number = DEFAULT_REFRESH_EXPIRE_DAYS;

	static async getRoleId(): Promise<string | null> {
		return isClient() ? ClientTokenService.getRoleId() : await getServerRoleId();
	}

	static async setRoleId(roleId: string) {
		if (isClient()) ClientTokenService.setRoleId(roleId);
		else await setServerRoleId(roleId);
	}

	static async setTokens(accessToken: string, refreshToken: string, refreshExpireDays?: number) {
		await setServerTokens(accessToken, refreshToken, refreshExpireDays);
	}

	static async getAccessToken(): Promise<string | null> {
		return isClient() ? ClientTokenService.getAccessToken() : await getServerAccessToken();
	}

	static async getRefreshToken(): Promise<string | null> {
		return isClient() ? null : await getServerRefreshToken();
	}

	static async clearTokens(): Promise<void> {
		if (isClient()) await ClientTokenService.clearTokens();
		else await clearServerTokens();
	}

	static async isLogin(): Promise<boolean> {
		return isClient() ? await ClientTokenService.isLogin() : await isServerLogin();
	}

	static async getUserId(): Promise<string> {
		const token = await this.getAccessToken();
		return token ? getUserId(token).userId : "0";
	}

	static async getUserDetail() {
		const token = await this.getAccessToken();
		return token ? getUserDetail(token) : null;
	}

	static async getValidAccessToken(): Promise<string | null> {
		const accessToken = await this.getAccessToken();
		if (accessToken) {
			const { exp } = getJwtExpiryAndRoleId(accessToken);
			if (exp && exp.getTime() - 30_000 > Date.now()) return accessToken;
		}

		if (isClient()) return await ClientTokenService.getValidAccessToken();

		const refreshToken = await getServerRefreshToken();
		if (!refreshToken) return null;
		return await getValidServerAccessToken(refreshToken);
	}
}
