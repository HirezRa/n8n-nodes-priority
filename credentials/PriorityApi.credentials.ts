import type {
	IAuthenticateGeneric,
	Icon,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class PriorityApi implements ICredentialType {
	name = 'priorityApi';

	displayName = 'Priority REST API';

	icon: Icon = { light: 'file:../icons/priority.svg', dark: 'file:../icons/priority.dark.svg' };

	documentationUrl = 'https://prioritysoftware.github.io/restapi/';

	properties: INodeProperties[] = [
		{
			displayName: 'Service Root URL',
			name: 'serviceRoot',
			type: 'string',
			default: '',
			placeholder: 'https://<host>/odata/Priority/tabula.ini/<company>',
			description:
				'Base OData serviceRoot. All API calls are relative to this, e.g., /CUSTOMERS, /ORDERS',
		},
		{
			displayName: 'Authentication',
			name: 'authType',
			type: 'options',
			default: 'basic',
			options: [
				{ name: 'Basic', value: 'basic' },
				{ name: 'Personal Access Token (PAT)', value: 'pat' },
			],
		},
		{
			displayName: 'Username',
			name: 'username',
			type: 'string',
			default: '',
			displayOptions: { show: { authType: ['basic'] } },
		},
		{
			displayName: 'Password',
			name: 'password',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			displayOptions: { show: { authType: ['basic'] } },
		},
		{
			displayName: 'Access Token',
			name: 'accessToken',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			displayOptions: { show: { authType: ['pat'] } },
			description: 'Personal Access Token',
		},
		{
			displayName: 'Application ID',
			name: 'appId',
			type: 'string',
			default: '',
			description: 'X-App-Id header when using application licensing (optional)',
		},
		{
			displayName: 'Application Key',
			name: 'appKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			description: 'X-App-Key header when using application licensing (optional)',
		},
		{
			displayName: 'Language Code',
			name: 'languageCode',
			type: 'number',
			default: 3,
			description: 'Language code for multi-lingual installations (3=US English)',
		},
		{
			displayName: 'Enable API Trace',
			name: 'enableTrace',
			type: 'boolean',
			default: false,
			description: 'Enable X-App-Trace header for troubleshooting API behavior',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				// Priority PAT requires Basic with username=PAT token, password literal "PAT"
				Authorization: '={{$credentials?.authType === "basic" ? "Basic " + Buffer.from(($credentials?.username || "") + ":" + ($credentials?.password || "")).toString("base64") : $credentials?.authType === "pat" ? "Basic " + Buffer.from(($credentials?.accessToken || "") + ":PAT").toString("base64") : undefined}}',
				'X-App-Id': '={{$credentials?.appId || undefined}}',
				'X-App-Key': '={{$credentials?.appKey || undefined}}',
				'X-App-Trace': '={{$credentials?.enableTrace ? "1" : undefined}}',
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials?.serviceRoot}}',
			url: '/',
			method: 'GET',
		},
	};
}