import type { INodeProperties, INodeExecutionData, IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { priorityApiRequest } from '../../shared/transport';

export const description: INodeProperties[] = [
	{
		displayName: 'Batch Operations',
		name: 'batchOperations',
		type: 'json',
		default: '[]',
		description: 'Array of batch operations to execute. Each operation should have: ID, method, URL, headers (optional), body (optional), dependsOn (optional).',
		displayOptions: { show: { resource: ['batch'] } },
	},
	{
		displayName: 'Response Format',
		name: 'responseFormat',
		type: 'options',
		options: [
			{ name: 'JSON', value: 'application/json' },
			{ name: 'Multipart Mixed', value: 'multipart/mixed' },
		],
		default: 'application/json',
		description: 'Response format for batch results',
		displayOptions: { show: { resource: ['batch'] } },
	},
];

export async function execute(this: IExecuteFunctions, items: INodeExecutionData[]): Promise<INodeExecutionData[][]> {
	const returnData: INodeExecutionData[] = [];
	for (let i = 0; i < items.length; i++) {
		const resource = this.getNodeParameter('resource', i) as string;
		if (resource !== 'batch') continue;
		const operation = this.getNodeParameter('operation', i) as string;

		if (operation === 'execute') {
			const batchOperations = this.getNodeParameter('batchOperations', i) as unknown as IDataObject[];
			const responseFormat = this.getNodeParameter('responseFormat', i) as string;
			
			const body: IDataObject = {
				requests: batchOperations,
			};
			
			const res = await priorityApiRequest.call(
				this,
				'POST',
				'/$batch',
				{},
				body,
				{ Accept: responseFormat },
			);
			returnData.push({ json: res });
			continue;
		}
	}
	return [returnData];
}
