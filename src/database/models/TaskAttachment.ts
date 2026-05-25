// adjunto
import { Model } from '@nozbe/watermelondb';
import { field, text, relation } from '@nozbe/watermelondb/decorators';
import Task from './Task';

export default class TaskAttachment extends Model {
    static table = 'task_attachments';

    @text('task_id') taskId!: string;
    @text('uri') uri!: string;
    @text('file_name') fileName?: string;
    @field('width') width?: number;
    @field('height') height?: number;
    @field('size') size?: number;

    @relation('tasks', 'task_id') task!: Task;
}
