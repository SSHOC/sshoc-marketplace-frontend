import * as api from "@acdh-oeaw/api-client-sshoc";

import type { AuthData } from "@/data/sshoc/api/common";
import type { User } from "@/data/sshoc/api/user";
import { createConfig } from "@/data/sshoc/lib/client";
import type { AllowedRequestOptions } from "@/data/sshoc/lib/types";

/** LoginData */
export interface SignInInput {
	username: string;
	password: string;
}

/** ImplicitGrantTokenData */
export interface ImplicitGrantTokenInput {
	token: string;
	registration: boolean;
}

/** OAuthRegistrationDto */
export interface OAuthRegistration {
	id: number;
	displayName?: string;
	email?: string;
}

/** OAuthRegistrationData */
export interface OAuthRegistrationInput {
	id: number;
	displayName: string;
	email: string;
	acceptedRegulations: boolean;
}

export interface AccessToken {
	token: string;
}

export interface RegistrationToken {
	token: string;
}

export namespace SignInUser {
	export type Body = SignInInput;
	export type Response = AccessToken;
}

export async function signInUser(
	data: SignInUser.Body,
	requestOptions?: AllowedRequestOptions,
): Promise<SignInUser.Response> {
	const response = await api.signIn(createConfig(), { body: data }, requestOptions);

	return { token: api.getAuthToken(response) };
}

export namespace GetCurrentUser {
	export type Response = User;
}

export async function getCurrentUser(
	auth: AuthData,
	requestOptions?: AllowedRequestOptions,
): Promise<GetCurrentUser.Response> {
	const response = await api.getCurrentUser(createConfig(auth), undefined, requestOptions);

	return response.data;
}

export namespace AuthorizeWithEosc {
	export interface SearchParams {
		successUrl: URL;
		registrationUrl: URL;
		errorUrl: URL;
	}
	export type Params = SearchParams;
}

export function authorizeWithEosc(params: AuthorizeWithEosc.Params): void {
	const url = api.getEoscAuthorizationUrl(createConfig(), {
		successRedirectUrl: String(params.successUrl),
		registrationRedirectUrl: String(params.registrationUrl),
		failureRedirectUrl: String(params.errorUrl),
	});

	/** Kick off redirect. */
	window.location.assign(url);
}

export type SignInResponse = AccessToken & { registration: false };
export type SignUpResponse = OAuthRegistration & RegistrationToken & { registration: true };

export namespace ValidateOAuthToken {
	export type Body = ImplicitGrantTokenInput;
	export type Response = SignInResponse | SignUpResponse;
}

export async function validateOAuthToken(
	data: ValidateOAuthToken.Body,
	requestOptions?: AllowedRequestOptions,
): Promise<ValidateOAuthToken.Response> {
	const { registration, token } = data;

	if (registration) {
		const response = await api.exchangeOAuthRegistrationToken(
			createConfig(),
			{ body: { token } },
			requestOptions,
		);

		return { ...response.data, token: api.getAuthToken(response), registration: true };
	}

	const response = await api.exchangeOAuthToken(
		createConfig(),
		{ body: { token } },
		requestOptions,
	);

	return { token: api.getAuthToken(response), registration: false };
}

export namespace SignUpUser {
	export type Body = RegistrationToken & OAuthRegistrationInput;
	export type Response = AccessToken & User;
}

export async function signUpUser(
	data: SignUpUser.Body,
	requestOptions?: AllowedRequestOptions,
): Promise<SignUpUser.Response> {
	const { acceptedRegulations, displayName, email, id, token } = data;
	const body = { acceptedRegulations, displayName, email, id };
	const response = await api.signUpOAuth(createConfig({ token }), { body }, requestOptions);

	return { ...response.data, token };
}
