// modelo Task v2
import { Model } from '@nozbe/watermelondb';
import { field, text, date, readonly } from '@nozbe/watermelondb/decorators';

export default class Task extends Model {
    static table = 'tasks';

    @text('title') title!: string;
    @field('completed') completed!: boolean;
    @field('modified_locally') modifiedLocally!: boolean;
    @field('user_id') userId!: number;
    @text('attachment_uri') attachmentUri?: string;
    @text('notes') notes?: string;

    @readonly @date('created_at') createdAt!: number;
    @readonly @date('updated_at') updatedAt!: number;
}
