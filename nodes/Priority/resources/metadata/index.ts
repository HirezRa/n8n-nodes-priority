import type { INodeProperties } from 'n8n-workflow';
import * as operations from './operations';

export const metadataDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Get Entity Metadata', value: 'getEntityMetadata', action: 'Get specific entity metadata v23 0' },
			{ name: 'Get Metadata', value: 'getMetadata', action: 'Get full service metadata' },
			{ name: 'Get OData Version', value: 'getODataVersion', action: 'Get o data service version' },
			{ name: 'Get Priority Version', value: 'getPriorityVersion', action: 'Get priority system version' },
			{ name: 'Get Service Root', value: 'getServiceRoot', action: 'Get available entities' },
			{ name: 'Refresh Metadata', value: 'refreshMetadata', action: 'Clear and refresh entity metadata v22 0' },
		],
		default: 'getServiceRoot',
		displayOptions: { show: { resource: ['metadata'] } },
	},
	...operations.description,
];
