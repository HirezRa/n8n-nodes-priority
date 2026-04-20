import type { INodeProperties } from 'n8n-workflow';
import * as operations from './operations';

export const batchDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Execute Batch', value: 'execute', action: 'Execute batch operations' },
		],
		default: 'execute',
		displayOptions: { show: { resource: ['batch'] } },
	},
	...operations.description,
];


