// esquema v2 — agrega campo notes a tasks
import { appSchema, tableSchema } from '@nozbe/watermelondb';

export default appSchema({
    version: 2,
    tables: [
        tableSchema({
            name: 'tasks',
            columns: [
                { name: 'title', type: 'string' },
                { name: 'completed', type: 'boolean' },
                { name: 'modified_locally', type: 'boolean' },
                { name: 'user_id', type: 'number' },
                { name: 'attachment_uri', type: 'string', isOptional: true },
                { name: 'notes', type: 'string', isOptional: true },
                { name: 'created_at', type: 'number' },
                { name: 'updated_at', type: 'number' },
            ],
        }),
        tableSchema({
            name: 'task_attachments',
            columns: [
                { name: 'task_id', type: 'string', isIndexed: true },
                { name: 'uri', type: 'string' },
                { name: 'file_name', type: 'string', isOptional: true },
                { name: 'width', type: 'number', isOptional: true },
                { name: 'height', type: 'number', isOptional: true },
                { name: 'size', type: 'number', isOptional: true },
            ],
        }),
    ],
});
