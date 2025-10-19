import type { INodeProperties, INodeExecutionData, IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { priorityApiRequest } from '../../shared/transport';

export const description: INodeProperties[] = [
	{
		displayName: 'Entity Collection',
		name: 'collection',
		type: 'string',
		default: '',
		placeholder: 'e.g. CUSTOMERS, ORDERS',
		description: 'OData entity set (Priority form)',
		displayOptions: { show: { resource: ['text'] } },
	},
	{
		displayName: 'Entity ID',
		name: 'entityId',
		type: 'string',
		default: '',
		description: 'Key of the entity',
		displayOptions: { show: { resource: ['text'] } },
	},
	{
		displayName: 'Text Field',
		name: 'textField',
		type: 'string',
		default: '',
		placeholder: 'e.g. NOTES, DESCRIPTION',
		description: 'Name of the text field',
		displayOptions: { show: { resource: ['text'] } },
	},
	{
		displayName: 'Text Content',
		name: 'textContent',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		description: 'Text content to set (HTML supported)',
		displayOptions: { show: { resource: ['text'], operation: ['set'] } },
	},
	{
		displayName: 'Append Mode',
		name: 'append',
		type: 'boolean',
		default: false,
		description: 'Whether to append to existing text (true) or replace (false)',
		displayOptions: { show: { resource: ['text'], operation: ['set'] } },
	},
	{
		displayName: 'Include Signature',
		name: 'signature',
		type: 'boolean',
		default: false,
		description: 'Whether to include user signature in text',
		displayOptions: { show: { resource: ['text'], operation: ['set'] } },
	},
];

export async function execute(this: IExecuteFunctions, items: INodeExecutionData[]): Promise<INodeExecutionData[][]> {
	const returnData: INodeExecutionData[] = [];
	for (let i = 0; i < items.length; i++) {
		const resource = this.getNodeParameter('resource', i) as string;
		if (resource !== 'text') continue;
		const operation = this.getNodeParameter('operation', i) as string;
		const collection = this.getNodeParameter('collection', i) as string;
		const entityId = this.getNodeParameter('entityId', i) as string;
		const textField = this.getNodeParameter('textField', i) as string;

		if (operation === 'get') {
			const res = await priorityApiRequest.call(this, 'GET', `/${collection}(${entityId})/${textField}`);
			returnData.push({ json: res });
			continue;
		}

		if (operation === 'set') {
			const textContent = this.getNodeParameter('textContent', i) as string;
			const append = this.getNodeParameter('append', i) as boolean;
			const signature = this.getNodeParameter('signature', i) as boolean;
			
			const body: IDataObject = {
				TEXT: textContent,
				APPEND: append,
				SIGNATURE: signature,
			};
			
			const res = await priorityApiRequest.call(this, 'PATCH', `/${collection}(${entityId})/${textField}`, {}, body);
			returnData.push({ json: res });
			continue;
		}
	}
	return [returnData];
}
