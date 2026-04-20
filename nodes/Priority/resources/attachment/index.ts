import type { INodeProperties } from 'n8n-workflow';
import * as operations from './operations';

export const attachmentDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		options: [
			{ name: 'Get Attachments', value: 'get', action: 'Get attachments for entity' },
			{ name: 'Upload Attachment', value: 'upload', action: 'Upload file attachment' },
			{ name: 'Download Attachment', value: 'download', action: 'Download attachment file' },
		],
		default: 'get',
		displayOptions: { show: { resource: ['attachment'] } },
	},
	...operations.description,
];


