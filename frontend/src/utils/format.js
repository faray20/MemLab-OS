export function formatPercent(ratio) {
    if (ratio === null || ratio === undefined || Number.isNaN(ratio))
        return '–';
    return `${Math.round(ratio * 1000) / 10}%`;
}

export function formatDate(value) {
    if (!value)
        return '';
    return new Date(value).toLocaleString(undefined, {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
}

// Saved inputs come back as arrays, form inputs are text. Both become "1, 2, 3".
export function formatList(value, max = 12) {
    const list = toNumberList(value);
    if (list.length <= max)
        return list.join(', ');
    return `${list.slice(0, max).join(', ')} … (${list.length} values)`;
}

// Turns "1, 2 3" or [1, 2, 3] into [1, 2, 3]. Text that is not a number is dropped.
export function toNumberList(value) {
    if (Array.isArray(value))
        return value.map(Number);
    if (value === undefined || value === null)
        return [];
    return String(value)
        .split(/[\s,]+/)
        .filter((part) => part !== '')
        .map(Number)
        .filter((n) => !Number.isNaN(n));
}

// Saved inputs store numbers and arrays; forms need strings.
export function toFormValues(input) {
    const values = {};
    Object.entries(input || {}).forEach(([key, value]) => {
        values[key] = Array.isArray(value) ? value.join(' ') : String(value);
    });
    return values;
}

// One line describing a run result, used in lists.
export function describeSummary(category, summary) {
    if (!summary)
        return '';
    if (category === 'allocation') {
        const total = summary.allocatedProcesses + summary.unallocatedProcesses;
        return `${summary.allocatedProcesses}/${total} placed · fragmentation ${summary.externalFragmentation}`;
    }
    if (category === 'replacement')
        return `${summary.faults} faults · ${summary.hits} hits · ${formatPercent(summary.hitRatio)} hit ratio`;
    if (category === 'paging')
        return `${summary.tlbHits} TLB hits · ${summary.pageFaults} page faults · ${summary.invalidAddresses} invalid`;
    return '';
}
