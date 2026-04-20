import type { INodeProperties, INodeExecutionData, IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { priorityApiRequest } from '../../shared/transport';

export const description: INodeProperties[] = [
	{
		displayName: 'Entity Name',
		name: 'entityName',
		type: 'string',
		default: '',
		placeholder: 'e.g. CUSTOMERS, ORDERS',
		description: 'Name of the entity to get metadata for',
		displayOptions: { show: { resource: ['metadata'], operation: ['getEntityMetadata', 'refreshMetadata'] } },
	},
];

export async function execute(this: IExecuteFunctions, items: INodeExecutionData[]): Promise<INodeExecutionData[][]> {
	const returnData: INodeExecutionData[] = [];
	for (let i = 0; i < items.length; i++) {
		const resource = this.getNodeParameter('resource', i) as string;
		if (resource !== 'metadata') continue;
		const operation = this.getNodeParameter('operation', i) as string;

		if (operation === 'getServiceRoot') {
			const res = await priorityApiRequest.call(this, 'GET', '/');
			returnData.push({ json: res });
			continue;
		}

		if (operation === 'getMetadata') {
			const res = await priorityApiRequest.call(this, 'GET', '/$metadata');
			returnData.push({ json: res });
			continue;
		}

		if (operation === 'getEntityMetadata') {
			const entityName = this.getNodeParameter('entityName', i) as string;
			const res = await priorityApiRequest.call(this, 'GET', `/$metadata(${entityName})`);
			returnData.push({ json: res });
			continue;
		}

		if (operation === 'getPriorityVersion') {
			const res = await priorityApiRequest.call(this, 'GET', '/GetPriorityVersion()');
			returnData.push({ json: res });
			continue;
		}

		if (operation === 'getODataVersion') {
			const res = await priorityApiRequest.call(this, 'GET', '/GetODataVersion()');
			returnData.push({ json: res });
			continue;
		}

		if (operation === 'refreshMetadata') {
			const entityName = this.getNodeParameter('entityName', i) as string;
			const body: IDataObject = entityName ? { Entity: entityName } : {};
			const res = await priorityApiRequest.call(this, 'POST', '/ClearEntityMetadata', {}, body);
			returnData.push({ json: res });
			continue;
		}
	}
	return [returnData];
}


