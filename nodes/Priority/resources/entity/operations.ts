import type { INodeProperties, INodeExecutionData, IExecuteFunctions, IDataObject } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';

import { priorityApiRequest, priorityApiRequestAllItems } from '../../shared/transport';

function encodeKey(entityId: string | Record<string, unknown>) {
	if (typeof entityId === 'string') return `(${entityId})`;
	const parts = Object.entries(entityId).map(([k, v]) => `${k}=${typeof v === 'string' ? `'${v}'` : (v as unknown as string | number)}`);
	return `(${parts.join(',')})`;
}

export const description: INodeProperties[] = [
	{
		displayName: 'Collection (Form)',
		name: 'collection',
		type: 'string',
		default: '',
		placeholder: 'e.g. CUSTOMERS, ORDERS',
		description: 'OData entity set (Priority form) to operate on',
		displayOptions: { show: { resource: ['entity'] } },
	},
	{
		displayName: 'Entity ID',
		name: 'entityId',
		type: 'string',
		default: '',
		description: 'Key of the entity',
		displayOptions: { show: { resource: ['entity'], operation: ['get', 'update', 'delete', 'getAttachment', 'uploadAttachment'] } },
	},
	{
		displayName: 'Query Options',
		name: 'queryOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		options: [
			{ displayName: '$Expand', name: '$expand', type: 'string', default: '', description: 'Expand related entities (subforms). Examples: ORDERITEMS_SUBFORM, ORDERSTEXT_SUBFORM, EXTFILES_SUBFORM.' },
			{ displayName: '$Filter', name: '$filter', type: 'string', default: '', description: 'Filter expression. Examples: CUSTNAME eq \'C001\', CURDATE ge 2024-01-01T00:00:00+02:00, ONHAND lt 10.' },
			{ displayName: '$Format', name: '$format', type: 'options', default: 'application/json', options: [
				{ name: 'JSON', value: 'application/json' },
				{ name: 'JSON with Full Metadata', value: 'application/json;odata.metadata=full' },
			], description: 'Response format' },
			{ displayName: '$Orderby', name: '$orderby', type: 'string', default: '', description: 'Sort expression. Examples: CURDATE desc, CUSTDES asc, TOTPRICE desc.' },
			{ displayName: '$Select', name: '$select', type: 'string', default: '', description: 'Comma-separated field list. Examples: CUSTNAME,CUSTDES,EMAIL or ORDNAME,CURDATE,TOTPRICE.' },
			{ displayName: '$Since', name: '$since', type: 'string', default: '', description: 'ISO datetime for incremental sync (requires BPM). Prefer UTC format to avoid DST issues, e.g. 2024-01-01T00:00:00Z.' },
			{ displayName: '$Skip', name: '$skip', type: 'number', typeOptions: { minValue: 0 }, default: 0, description: 'Number of records to skip (for pagination)' },
			{ displayName: '$Top', name: '$top', type: 'number', typeOptions: { minValue: 1 }, default: 100, description: 'Number of records to return (max recommended: 1000)' },
		],
		displayOptions: { show: { resource: ['entity'], operation: ['getAll'] } },
	},
	{
		displayName: 'JSON Body',
		name: 'jsonBody',
		type: 'json',
		default: '{}',
		description: 'Payload for create/update operations',
		hint: 'For customers: {"CUSTNAME":"C001","CUSTDES":"Customer Name","EMAIL":"email@example.com"}. For orders with items: {"CUSTNAME":"C001","ORDERITEMS_SUBFORM":[{"PARTNAME":"ITEM001","TQUANT":5}]}',
		displayOptions: { show: { resource: ['entity'], operation: ['create', 'update'] } },
	},
];

export async function execute(this: IExecuteFunctions, items: INodeExecutionData[]): Promise<INodeExecutionData[][]> {
	const returnData: INodeExecutionData[] = [];
	
	for (let i = 0; i < items.length; i++) {
		try {
			const resource = this.getNodeParameter('resource', i) as string;
			if (resource !== 'entity') continue;
			
			const operation = this.getNodeParameter('operation', i) as string;
			const collection = this.getNodeParameter('collection', i) as string;

			// Validate required parameters
			if (!collection) {
				throw new NodeOperationError(this.getNode(), 'Collection (Form) is required', { itemIndex: i });
			}

			if (operation === 'get') {
				const entityId = this.getNodeParameter('entityId', i) as string | Record<string, unknown>;
				if (!entityId) {
					throw new NodeOperationError(this.getNode(), 'Entity ID is required for get operation', { itemIndex: i });
				}
				const res = await priorityApiRequest.call(this, 'GET', `/${collection}${encodeKey(entityId)}`);
				returnData.push({ 
					json: res,
					pairedItem: { item: i }
				});
				continue;
			}

			if (operation === 'getAll') {
				const queryOptions = this.getNodeParameter('queryOptions', i, {}) as IDataObject;
				const qs: IDataObject = {};
				for (const k of ['$filter', '$orderby', '$top', '$skip', '$select', '$expand', '$since', '$format']) {
					if (queryOptions[k]) qs[k] = queryOptions[k];
				}
				const res = await priorityApiRequestAllItems.call(this, 'GET', `/${collection}`, qs);
				for (const r of res) {
					returnData.push({ 
						json: r,
						pairedItem: { item: i }
					});
				}
				continue;
			}

			if (operation === 'create') {
				const body = this.getNodeParameter('jsonBody', i) as unknown as IDataObject;
				if (!body || Object.keys(body).length === 0) {
					throw new NodeOperationError(this.getNode(), 'JSON Body is required for create operation', { itemIndex: i });
				}
				const res = await priorityApiRequest.call(this, 'POST', `/${collection}`, {}, body as IDataObject);
				returnData.push({ 
					json: res,
					pairedItem: { item: i }
				});
				continue;
			}

			if (operation === 'update') {
				const entityId = this.getNodeParameter('entityId', i) as string | Record<string, unknown>;
				const body = this.getNodeParameter('jsonBody', i) as unknown as IDataObject;
				if (!entityId) {
					throw new NodeOperationError(this.getNode(), 'Entity ID is required for update operation', { itemIndex: i });
				}
				if (!body || Object.keys(body).length === 0) {
					throw new NodeOperationError(this.getNode(), 'JSON Body is required for update operation', { itemIndex: i });
				}
				const res = await priorityApiRequest.call(
					this,
					'PATCH',
					`/${collection}${encodeKey(entityId)}`,
					{},
					body as IDataObject,
				);
				returnData.push({ 
					json: res,
					pairedItem: { item: i }
				});
				continue;
			}

			if (operation === 'delete') {
				const entityId = this.getNodeParameter('entityId', i) as string | Record<string, unknown>;
				if (!entityId) {
					throw new NodeOperationError(this.getNode(), 'Entity ID is required for delete operation', { itemIndex: i });
				}
				await priorityApiRequest.call(this, 'DELETE', `/${collection}${encodeKey(entityId)}`);
				returnData.push({ 
					json: { success: true },
					pairedItem: { item: i }
				});
				continue;
			}

			if (operation === 'getAttachment') {
				const entityId = this.getNodeParameter('entityId', i) as string | Record<string, unknown>;
				if (!entityId) {
					throw new NodeOperationError(this.getNode(), 'Entity ID is required for getAttachment operation', { itemIndex: i });
				}
				const res = await priorityApiRequest.call(
					this,
					'GET',
					`/${collection}${encodeKey(entityId)}/$value`,
				);
				returnData.push({ 
					json: res,
					pairedItem: { item: i }
				});
				continue;
			}

			if (operation === 'uploadAttachment') {
				const entityId = this.getNodeParameter('entityId', i) as string | Record<string, unknown>;
				const body = this.getNodeParameter('jsonBody', i) as unknown as IDataObject;
				if (!entityId) {
					throw new NodeOperationError(this.getNode(), 'Entity ID is required for uploadAttachment operation', { itemIndex: i });
				}
				if (!body || Object.keys(body).length === 0) {
					throw new NodeOperationError(this.getNode(), 'JSON Body is required for uploadAttachment operation', { itemIndex: i });
				}
				const res = await priorityApiRequest.call(
					this,
					'PUT',
					`/${collection}${encodeKey(entityId)}/$value`,
					{},
					body as IDataObject,
				);
				returnData.push({ 
					json: res,
					pairedItem: { item: i }
				});
				continue;
			}

			// If we reach here, operation is not supported
			throw new NodeOperationError(this.getNode(), `Unknown operation: ${operation}`, { itemIndex: i });

		} catch (error) {
			// Handle errors according to v2 guidelines
			if (this.continueOnFail()) {
				returnData.push({
					json: { 
						error: error.message,
						itemIndex: i 
					},
					pairedItem: { item: i }
				});
			} else {
				// Re-throw the error to be handled by n8n
				throw error;
			}
		}
	}
	
	return [returnData];
}


