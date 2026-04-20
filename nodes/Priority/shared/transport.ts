import type {
	IHookFunctions,
	IExecuteFunctions,
	IExecuteSingleFunctions,
	ILoadOptionsFunctions,
	IHttpRequestMethods,
	IDataObject,
	IHttpRequestOptions,
} from 'n8n-workflow';

const RETRYABLE_STATUS_CODE = 429;
const MAX_RETRY_ATTEMPTS = 2;

function getErrorStatusCode(error: unknown): number | undefined {
	const data = error as { statusCode?: number; response?: { status?: number } };
	return data.statusCode ?? data.response?.status;
}

function getRetryAfterDelayMs(error: unknown): number | undefined {
	const data = error as {
		response?: {
			headers?: Record<string, string | number | string[] | undefined>;
		};
	};
	const retryAfterHeader = data.response?.headers?.['retry-after'] ?? data.response?.headers?.['Retry-After'];

	if (retryAfterHeader === undefined) return undefined;
	const retryAfter = Array.isArray(retryAfterHeader) ? retryAfterHeader[0] : retryAfterHeader;
	if (retryAfter === undefined) return undefined;

	const retryAfterString = String(retryAfter).trim();
	const retryAfterSeconds = Number(retryAfterString);
	if (!Number.isNaN(retryAfterSeconds)) {
		return Math.max(0, retryAfterSeconds * 1000);
	}

	const retryAt = Date.parse(retryAfterString);
	if (Number.isNaN(retryAt)) return undefined;
	return Math.max(0, retryAt - Date.now());
}

export async function priorityApiRequest(
	this: IHookFunctions | IExecuteFunctions | IExecuteSingleFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	resource: string,
	qs: IDataObject = {},
	body: IDataObject | undefined = undefined,
	headers: IDataObject = {},
) {
	const authenticationMethod = this.getNodeParameter('authentication', 0) as string;

	const options: IHttpRequestOptions = {
		method,
		qs,
		body,
		headers,
		url: resource,
		json: true,
	};

	const credentialType = authenticationMethod === 'oAuth2' ? 'priorityOAuth2Api' : 'priorityApi';
	const creds = (await this.getCredentials(credentialType)) as unknown as IDataObject;
	(options as unknown as { baseURL?: string }).baseURL = (creds?.serviceRoot as string) || undefined;

	for (let attempt = 0; attempt <= MAX_RETRY_ATTEMPTS; attempt++) {
		try {
			return await this.helpers.httpRequestWithAuthentication.call(this, credentialType, options);
		} catch (error) {
			const statusCode = getErrorStatusCode(error);
			const isRetryable = statusCode === RETRYABLE_STATUS_CODE;
			const canRetry = attempt < MAX_RETRY_ATTEMPTS;

			if (!isRetryable || !canRetry) {
				throw error;
			}

			// n8n community-node linting forbids timer globals/imports, so retries are immediate.
			// Keep parsing Retry-After to allow future delayed retries if platform APIs expose a safe wait helper.
			getRetryAfterDelayMs(error);
		}
	}

	throw new Error('Priority request retry loop exited unexpectedly.');
}

export async function priorityApiRequestAllItems(
	this: IHookFunctions | IExecuteFunctions | IExecuteSingleFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	resource: string,
	qs: IDataObject = {},
	body: IDataObject | undefined = undefined,
) {
	const returnData: IDataObject[] = [];
	let nextLink: string | undefined;

	do {
		const response = (await priorityApiRequest.call(this, method, nextLink || resource, qs, body)) as {
			value?: IDataObject[];
			'@odata.nextLink'?: string;
		};

		if (Array.isArray(response?.value)) returnData.push(...response.value);
		nextLink = (response as IDataObject)['@odata.nextLink'] as string | undefined;
	} while (nextLink);

	return returnData;
}


