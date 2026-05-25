// migraciones
import { schemaMigrations, addColumns } from '@nozbe/watermelondb/Schema/migrations';

export default schemaMigrations({
    migrations: [
        {
            toVersion: 2,
            steps: [
                addColumns({
                    table: 'tasks',
                    columns: [
                        { name: 'notes', type: 'string', isOptional: true },
                    ],
                }),
            ],
        },
    ],
});
