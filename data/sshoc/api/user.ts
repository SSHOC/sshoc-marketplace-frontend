import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData, PaginatedRequest, PaginatedResponse } from "@/data/sshoc/api/common";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions, IsoDateString } from "@/data/sshoc/lib/types";
import {
	userDisplayNameInputSchema,
	userInputSchema,
	userNewPasswordInputSchema,
} from "@/data/sshoc/validation-schemas/user";

export const userStatus = ["during-registration", "enabled", "locked"] as const;

export type UserStatus = (typeof userStatus)[number];

export const userRoles = [
	"contributor",
	"system-contributor",
	"moderator",
	"system-moderator",
	"administrator",
] as const;

export type UserRole = (typeof userRoles)[number];

export const userSortOrders = ["username", "date"] as const;

export type UserSortOrder = (typeof userSortOrders)[number];

export function isUserSortOrder(sortOrder: string): sortOrder is UserSortOrder {
	return userSortOrders.includes(sortOrder as UserSortOrder);
}

/** UserDto */
export interface User {
	id: number;
	username: string;
	displayName: string;
	status: UserStatus;
	registrationDate: IsoDateString;
	role: UserRole;
	/** Depends on the endpoint and the role of the current user. */
	email?: string;
	config: boolean;
}

/** UserCore */
export interface UserInput {
	username: string;
	displayName: string;
	password: string;
	/** @default 'contributor' */
	role?: UserRole;
	email: string;
}

/** UserDisplayNameCore */
export interface UserDisplayNameInput {
	displayName: string;
}

/** NewPasswordData */
export interface UserNewPasswordInput {
	newPassword: string;
	verifiedPassword: string;
	currentPassword: string;
}

export namespace GetUsers {
	export type SearchParams = PaginatedRequest<{
		q?: string;
		order?: UserSortOrder;
	}>;
	export type Params = SearchParams;
	export type Response = PaginatedResponse<{
		users: Array<User>;
	}>;
}

export async function getUsers(
	params: GetUsers.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetUsers.Response> {
	const response = await api.getUsers(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace GetUser {
	export interface PathParams {
		id: number;
	}
	export type Params = PathParams;
	export type Response = User;
}

export async function getUser(
	params: GetUser.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetUser.Response> {
	const response = await api.getUser(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace CreateUser {
	export type Body = UserInput;
	export type Response = User;
}

export async function createUser(
	data: CreateUser.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<CreateUser.Response> {
	const body = userInputSchema.parse(data);
	const response = await api.createUser(createConfig(auth), { body }, requestOptions);

	return response.data;
}

export namespace UpdateUserDisplayName {
	export interface PathParams {
		id: number;
	}
	export type Params = PathParams;
	export type Body = UserDisplayNameInput;
	export type Response = User;
}

export async function updateUserDisplayName(
	params: UpdateUserDisplayName.Params,
	data: UpdateUserDisplayName.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateUserDisplayName.Response> {
	const body = userDisplayNameInputSchema.parse(data);
	const response = await api.updateUserDisplayName(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace UpdateUserPassword {
	export interface PathParams {
		id: number;
	}
	export type Params = PathParams;
	export type Body = UserNewPasswordInput;
	export type Response = User;
}

export async function updateUserPassword(
	params: UpdateUserPassword.Params,
	data: UpdateUserPassword.Body,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateUserPassword.Response> {
	const body = userNewPasswordInputSchema.parse(data);
	const response = await api.updateUserPassword(
		createConfig(auth),
		{ ...params, body },
		requestOptions,
	);

	return response.data;
}

export namespace UpdateUserRole {
	export interface PathParams {
		id: number;
		role: UserRole;
	}
	export type Params = PathParams;
	export type Response = User;
}

export async function updateUserRole(
	params: UpdateUserRole.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateUserRole.Response> {
	const response = await api.updateUserRole(createConfig(auth), params, requestOptions);

	return response.data;
}

export namespace UpdateUserStatus {
	export interface PathParams {
		id: number;
		status: UserStatus;
	}
	export type Params = PathParams;
	export type Response = User;
}

export async function updateUserStatus(
	params: UpdateUserStatus.Params,
	auth?: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<UpdateUserStatus.Response> {
	const response = await api.updateUserStatus(createConfig(auth), params, requestOptions);

	return response.data;
}
