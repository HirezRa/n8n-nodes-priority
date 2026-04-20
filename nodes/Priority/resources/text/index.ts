import type { INodeProperties } from 'n8n-workflow';
import * as operations from './operations';

export const textDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Get Text', value: 'get', action: 'Get text content' },
			{ name: 'Set Text', value: 'set', action: 'Set text content' },
		],
		default: 'get',
		displayOptions: { show: { resource: ['text'] } },
	},
	...operations.description,
];


