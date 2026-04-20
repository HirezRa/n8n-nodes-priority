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
		displayOptions: { show: { resource: ['attachment'] } },
	},
	{
		displayName: 'Entity ID',
		name: 'entityId',
		type: 'string',
		default: '',
		description: 'Key of the entity',
		displayOptions: { show: { resource: ['attachment'] } },
	},
	{
		displayName: 'Attachment Subform',
		name: 'attachmentSubform',
		type: 'string',
		default: 'EXTFILES_SUBFORM',
		description: 'Name of the attachment subform',
		displayOptions: { show: { resource: ['attachment'] } },
	},
	{
		displayName: 'File Description',
		name: 'fileDescription',
		type: 'string',
		default: '',
		description: 'Description of the file',
		displayOptions: { show: { resource: ['attachment'], operation: ['upload'] } },
	},
	{
		displayName: 'File Data',
		name: 'fileData',
		type: 'string',
		typeOptions: { rows: 4 },
		default: '',
		description: 'File content as data URI (data:mime/type;base64,content)',
		displayOptions: { show: { resource: ['attachment'], operation: ['upload'] } },
	},
	{
		displayName: 'File Extension',
		name: 'fileExtension',
		type: 'string',
		default: '',
		placeholder: 'e.g. .pdf, .docx',
		description: 'File extension (v22.0+)',
		displayOptions: { show: { resource: ['attachment'], operation: ['upload'] } },
	},
	{
		displayName: 'Attachment Number',
		name: 'attachmentNumber',
		type: 'number',
		default: 1,
		description: 'Attachment number to download',
		displayOptions: { show: { resource: ['attachment'], operation: ['download'] } },
	},
];

export async function execute(this: IExecuteFunctions, items: INodeExecutionData[]): Promise<INodeExecutionData[][]> {
	const returnData: INodeExecutionData[] = [];
	for (let i = 0; i < items.length; i++) {
		const resource = this.getNodeParameter('resource', i) as string;
		if (resource !== 'attachment') continue;
		const operation = this.getNodeParameter('operation', i) as string;
		const collection = this.getNodeParameter('collection', i) as string;
		const entityId = this.getNodeParameter('entityId', i) as string;
		const attachmentSubform = this.getNodeParameter('attachmentSubform', i) as string;

		if (operation === 'get') {
			const qs: IDataObject = {
				$expand: attachmentSubform,
			};
			const res = await priorityApiRequest.call(this, 'GET', `/${collection}(${entityId})`, qs);
			returnData.push({ json: res });
			continue;
		}

		if (operation === 'upload') {
			const fileDescription = this.getNodeParameter('fileDescription', i) as string;
			const fileData = this.getNodeParameter('fileData', i) as string;
			const fileExtension = this.getNodeParameter('fileExtension', i) as string;
			
			const body: IDataObject = {
				EXTFILEDES: fileDescription,
				EXTFILENAME: fileData,
			};
			
			if (fileExtension) {
				body.SUFFIX = fileExtension;
			}
			
			const res = await priorityApiRequest.call(this, 'POST', `/${collection}(${entityId})/${attachmentSubform}`, {}, body);
			returnData.push({ json: res });
			continue;
		}

		if (operation === 'download') {
			const attachmentNumber = this.getNodeParameter('attachmentNumber', i) as number;
			const res = await priorityApiRequest.call(this, 'GET', `/${collection}(${entityId})/${attachmentSubform}(${attachmentNumber})`);
			returnData.push({ json: res });
			continue;
		}
	}
	return [returnData];
}


