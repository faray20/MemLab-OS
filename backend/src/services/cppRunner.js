const { execFile } = require('child_process');
const config = require('../config');

// Exit codes used by the C++ API mode (os-core/api/api_mode.cpp)
const EXIT_INVALID_INPUT = 1;

function coreError(status, message, details) {
    const error = new Error(message);
    error.status = status;
    if (details)
        error.details = details;
    return error;
}

// Turns { frames: 3, references: [7, 0, 1] } into
// ['--frames', '3', '--references', '7,0,1']
function toArgs(options) {
    const args = [];
    for (const [key, value] of Object.entries(options)) {
        args.push(`--${key}`, Array.isArray(value) ? value.join(',') : String(value));
    }
    return args;
}

// Runs the C++ executable and resolves with its parsed JSON output.
function runCore(command, options = {}) {
    const args = [command, ...toArgs(options)];

    return new Promise((resolve, reject) => {
        execFile(
            config.memlabBinary,
            args,
            { timeout: config.coreTimeoutMs, windowsHide: true, maxBuffer: 10 * 1024 * 1024 },
            (error, stdout) => {
                if (error && error.code === 'ENOENT') {
                    return reject(coreError(503,
                        'OS core executable not found. Run make inside os-core/ first.'));
                }

                if (error && error.killed) {
                    return reject(coreError(504, 'OS core took too long to respond'));
                }

                let result;
                try {
                    result = JSON.parse(stdout);
                } catch {
                    return reject(coreError(500, 'OS core returned invalid output'));
                }

                if (!result.success) {
                    const status = error && error.code === EXIT_INVALID_INPUT ? 400 : 500;
                    return reject(coreError(status, result.error));
                }

                const { success, ...data } = result;
                resolve(data);
            }
        );
    });
}

module.exports = { runCore, toArgs };
