import type {
	IHookFunctions,
	IExecuteFunctions,
	IExecuteSingleFunctions,
	ILoadOptionsFunctions,
	IHttpRequestMethods,
	IDataObject,
	IHttpRequestOptions,
} from 'n8n-workflow';

export async function priorityApiRequest(
	this: IHookFunctions | IExecuteFunctions | IExecuteSingleFunctions | ILoadOptionsFunctions,
	method: IHttpRequestMethods,
	resource: string,
	qs: IDataObject = {},
	body: IDataObject | undefined = undefined,
) {
	const authenticationMethod = this.getNodeParameter('authentication', 0) as string;

	const options: IHttpRequestOptions = {
		method,
		qs,
		body,
		url: resource,
		json: true,
	};

	const credentialType = authenticationMethod === 'oAuth2' ? 'priorityOAuth2Api' : 'priorityApi';
	const creds = (await this.getCredentials(credentialType)) as unknown as IDataObject;
	(options as unknown as { baseURL?: string }).baseURL = (creds?.serviceRoot as string) || undefined;

	return this.helpers.httpRequestWithAuthentication.call(this, credentialType, options);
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


