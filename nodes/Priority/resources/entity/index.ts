import type { INodeProperties } from 'n8n-workflow';
import * as operations from './operations';

export const entityDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Attachment: Get', value: 'getAttachment', action: 'Download attachment' },
			{ name: 'Attachment: Upload', value: 'uploadAttachment', action: 'Upload attachment' },
			{ name: 'Create', value: 'create', action: 'Create an entity' },
			{ name: 'Delete', value: 'delete', action: 'Delete an entity' },
			{ name: 'Get', value: 'get', action: 'Get a single entity by ID' },
			{ name: 'Get Many', value: 'getAll', action: 'List entities with query options' },
			{ name: 'Update', value: 'update', action: 'Update an entity' },
		],
		default: 'getAll',
		displayOptions: { show: { resource: ['entity'] } },
	},
	...operations.description,
];


