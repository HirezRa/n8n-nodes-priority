import type { INodeProperties, INodeExecutionData, IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { priorityApiRequest } from '../../shared/transport';

export const description: INodeProperties[] = [
	{
		displayName: 'Webhook URL',
		name: 'webhookUrl',
		type: 'string',
		default: '',
		placeholder: 'https://your-app.com/webhook',
		description: 'URL to receive webhook events',
		displayOptions: { show: { resource: ['webhook'], operation: ['subscribe'] } },
	},
	{
		displayName: 'Events',
		name: 'events',
		type: 'multiOptions',
		options: [
			{ name: 'Entity Created', value: 'created' },
			{ name: 'Entity Updated', value: 'updated' },
			{ name: 'Entity Deleted', value: 'deleted' },
		],
		default: ['created', 'updated'],
		displayOptions: { show: { resource: ['webhook'], operation: ['subscribe'] } },
	},
	{
		displayName: 'Entity Types',
		name: 'entityTypes',
		type: 'string',
		default: '',
		placeholder: 'CUSTOMERS,ORDERS',
		description: 'Comma-separated list of entity types to monitor',
		displayOptions: { show: { resource: ['webhook'], operation: ['subscribe'] } },
	},
	{
		displayName: 'Subscription ID',
		name: 'subscriptionId',
		type: 'string',
		default: '',
		description: 'ID of subscription to unsubscribe from',
		displayOptions: { show: { resource: ['webhook'], operation: ['unsubscribe'] } },
	},
];

export async function execute(this: IExecuteFunctions, items: INodeExecutionData[]): Promise<INodeExecutionData[][]> {
	const returnData: INodeExecutionData[] = [];
	for (let i = 0; i < items.length; i++) {
		const resource = this.getNodeParameter('resource', i) as string;
		if (resource !== 'webhook') continue;
		const operation = this.getNodeParameter('operation', i) as string;

		if (operation === 'subscribe') {
			const webhookUrl = this.getNodeParameter('webhookUrl', i) as string;
			const events = this.getNodeParameter('events', i) as string[];
			const entityTypes = this.getNodeParameter('entityTypes', i) as string;
			
			const body: IDataObject = {
				url: webhookUrl,
				events,
				entityTypes: entityTypes.split(',').map(t => t.trim()),
			};
			
			const res = await priorityApiRequest.call(this, 'POST', '/webhooks', {}, body);
			returnData.push({ json: res });
			continue;
		}

		if (operation === 'unsubscribe') {
			const subscriptionId = this.getNodeParameter('subscriptionId', i) as string;
			await priorityApiRequest.call(this, 'DELETE', `/webhooks/${subscriptionId}`);
			returnData.push({ json: { success: true, subscriptionId } });
			continue;
		}

		if (operation === 'list') {
			const res = await priorityApiRequest.call(this, 'GET', '/webhooks');
			returnData.push({ json: res });
			continue;
		}
	}
	return [returnData];
}


