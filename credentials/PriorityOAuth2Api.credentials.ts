import type { Icon, ICredentialType, INodeProperties } from 'n8n-workflow';

export class PriorityOAuth2Api implements ICredentialType {
	name = 'priorityOAuth2Api';

	extends = ['oAuth2Api'];

	displayName = 'Priority OAuth2 API';

	icon: Icon = { light: 'file:../icons/priority.svg', dark: 'file:../icons/priority.dark.svg' };

	documentationUrl = 'https://prioritysoftware.github.io/restapi/authenticate/';

	properties: INodeProperties[] = [
		{ displayName: 'Grant Type', name: 'grantType', type: 'hidden', default: 'authorizationCode' },
		{ displayName: 'Scope', name: 'scope', type: 'hidden', default: 'openid rest_api' },
		{ displayName: 'Auth URI Query Parameters', name: 'authQueryParameters', type: 'hidden', default: '' },
		{ displayName: 'Authentication', name: 'authentication', type: 'hidden', default: 'header' },
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'string',
			default: 'https://<PRIORITY_DOMAIN>/accounts/connect/authorize',
			description: 'Use discovery if available: https://<PRIORITY_DOMAIN>/accounts/.well-known/openid-configuration',
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'string',
			default: 'https://<PRIORITY_DOMAIN>/accounts/connect/token',
		},
	];
}


