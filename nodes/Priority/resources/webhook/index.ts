import type { INodeProperties } from 'n8n-workflow';
import * as operations from './operations';

export const webhookDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Subscribe', value: 'subscribe', action: 'Subscribe to webhook events' },
			{ name: 'Unsubscribe', value: 'unsubscribe', action: 'Unsubscribe from webhook events' },
			{ name: 'List Subscriptions', value: 'list', action: 'List active webhook subscriptions' },
		],
		default: 'subscribe',
		displayOptions: { show: { resource: ['webhook'] } },
	},
	...operations.description,
];


