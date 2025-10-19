import { NodeConnectionTypes, type INodeType, type INodeTypeDescription, type IExecuteFunctions, type INodeExecutionData, NodeOperationError } from 'n8n-workflow';

// Extend the interface to support usableAsTool
declare module 'n8n-workflow' {
	interface INodeTypeDescription {
		usableAsTool?: boolean;
	}
}
import { entityDescription } from './resources/entity';
import { webhookDescription } from './resources/webhook';
import { batchDescription } from './resources/batch';
import { textDescription } from './resources/text';
import { attachmentDescription } from './resources/attachment';
import { metadataDescription } from './resources/metadata';
import { execute as executeEntity } from './resources/entity/operations';
import { execute as executeWebhook } from './resources/webhook/operations';
import { execute as executeBatch } from './resources/batch/operations';
import { execute as executeText } from './resources/text/operations';
import { execute as executeAttachment } from './resources/attachment/operations';
import { execute as executeMetadata } from './resources/metadata/operations';

export class Priority implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Priority',
		name: 'priority',
		icon: { light: 'file:../../icons/priority.svg', dark: 'file:../../icons/priority.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Complete integration with Priority ERP system via OData REST API. Supports CRUD operations, advanced queries, attachments, text operations, batch processing, webhooks, and metadata management.',
		defaults: { name: 'Priority' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'priorityApi',
				required: true,
				displayOptions: { show: { authentication: ['basicOrPat'] } },
			},
			{
				name: 'priorityOAuth2Api',
				required: true,
				displayOptions: { show: { authentication: ['oAuth2'] } },
			},
		],
		requestDefaults: {
			headers: {
				Accept: 'application/json',
				'Content-Type': 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Authentication',
				name: 'authentication',
				type: 'options',
				default: 'basicOrPat',
				options: [
					{ name: 'Basic / PAT', value: 'basicOrPat' },
					{ name: 'OAuth2', value: 'oAuth2' },
				],
			},
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Attachment', value: 'attachment' },
					{ name: 'Batch', value: 'batch' },
					{ name: 'Entity', value: 'entity' },
					{ name: 'Metadata', value: 'metadata' },
					{ name: 'Text', value: 'text' },
					{ name: 'Webhook', value: 'webhook' },
				],
				default: 'entity',
			},
			...entityDescription,
			...webhookDescription,
			...batchDescription,
			...textDescription,
			...attachmentDescription,
			...metadataDescription,
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const resource = this.getNodeParameter('resource', 0) as string;

		switch (resource) {
			case 'entity':
				return executeEntity.call(this, items);
			case 'webhook':
				return executeWebhook.call(this, items);
			case 'batch':
				return executeBatch.call(this, items);
			case 'text':
				return executeText.call(this, items);
			case 'attachment':
				return executeAttachment.call(this, items);
			case 'metadata':
				return executeMetadata.call(this, items);
			default:
				throw new NodeOperationError(this.getNode(), `Unknown resource: ${resource}`);
		}
	}
}


