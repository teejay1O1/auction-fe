import { format, formatDistanceToNow, isValid, parseISO } from 'date-fns';

export function formatDate(dateString: string): string {
    const date = parseISO(dateString);
    if (!isValid(date)) return 'Invalid date';
    return format(date, 'MMM d, yyyy');
}

export function formatDateTime(dateString: string): string {
    const date = parseISO(dateString);
    if (!isValid(date)) return 'Invalid date';
    return format(date, 'MMM d, yyyy · h:mm a');
}

export function formatRelativeTime(dateString: string): string {
    const date = parseISO(dateString);
    if (!isValid(date)) return '';
    return formatDistanceToNow(date, { addSuffix: true });
}

export function toLocalDateTimeValue(dateString: string): string {
    const date = parseISO(dateString);
    if (!isValid(date)) return '';
    return format(date, "yyyy-MM-dd'T'HH:mm");
}
