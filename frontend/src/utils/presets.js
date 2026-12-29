// Ready made inputs, so a demo does not start with typing numbers.

export const ALLOCATION_PRESETS = [
    { name: 'Textbook example', input: { blocks: '100 500 200 300 600', processes: '212 417 112 426' } },
    { name: 'Fragmented memory', input: { blocks: '50 120 80 300 60 200', processes: '110 70 190 55 260' } },
    { name: 'Everything fits', input: { blocks: '400 400 400', processes: '100 150 200 250' } },
];

export const REPLACEMENT_PRESETS = [
    { name: 'Textbook string', input: { frames: '3', references: '7 0 1 2 0 3 0 4 2 3 0 3 2 1 2 0 1 7 0 1' } },
    { name: "Belady's anomaly", input: { frames: '3', references: '1 2 3 4 1 2 5 1 2 3 4 5' } },
    { name: 'Looping pages', input: { frames: '3', references: '1 2 3 4 1 2 3 4 1 2 3 4' } },
];

export const PAGING_PRESETS = [
    {
        name: 'Small example',
        input: { pageSize: '100', frameCount: '4', pageTable: '2 -1 0 3', tlbSize: '2', addresses: '50 150 250 320 999 30' },
    },
    {
        name: '1 KB pages',
        input: { pageSize: '1024', frameCount: '8', pageTable: '5 1 -1 7 0 -1 3', tlbSize: '3', addresses: '100 1500 2100 3200 5000 7000 4100 300' },
    },
];

export const BELADY_REFERENCES = '1 2 3 4 1 2 5 1 2 3 4 5';
