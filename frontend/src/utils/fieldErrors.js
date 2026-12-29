// The backend reports problems as details: [{ field: "blocks[1]", message }].
// This groups them by form field ("blocks"), so each input can show its own messages.
// Trace inputs are reported as "input.blocks[1]", which also maps to "blocks".
export function fieldErrors(error) {
    const map = {};
    (error?.details || []).forEach(({ field, message }) => {
        if (!field)
            return;
        const name = field.replace(/^input\./, '').replace(/\[\d+\]$/, '').split('.')[0];
        (map[name] ||= []).push(message);
    });
    return map;
}
