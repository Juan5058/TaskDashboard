// configuracion bd
import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import schema from './schema';
import migrations from './migrations';
import Task from './models/Task';
import TaskAttachment from './models/TaskAttachment';

const adapter = new SQLiteAdapter({
    schema,
    migrations,
    dbName: 'TasksDB',
    jsi: false,
    onSetUpError: (error) => {
        console.error('Error bd', error);
    }
});

export const database = new Database({
    adapter,
    modelClasses: [
        Task,
        TaskAttachment,
    ],
});
