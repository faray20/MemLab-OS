import { processColor } from './memoryState';

// One row per memory block. Bar length is proportional to the block size,
// coloured parts are processes, the hatched part is free space.
export default function MemoryMap({ blocks, current }) {
    const largest = Math.max(...blocks.map((b) => b.size), 1);

    return (
        <div className="memory-map" role="list" aria-label="Memory blocks">
            {blocks.map((block) => {
                const isTarget = current?.allocated && current.block === block.index;
                return (
                    <div key={block.index} className={`mem-row ${isTarget ? 'is-target' : ''}`} role="listitem">
                        <div className="mem-label">
                            <strong>Block {block.index}</strong>
                            <span>{block.size}</span>
                        </div>
                        <div className="mem-track">
                            <div className="mem-block" style={{ width: `${(block.size / largest) * 100}%` }}>
                                {block.parts.map((part) => (
                                    <div
                                        key={part.process}
                                        className={`seg ${processColor(part.process)} ${current?.process === part.process ? 'seg-new' : ''}`}
                                        style={{ flexGrow: part.size }}
                                        title={`P${part.process}: ${part.size}`}
                                    >
                                        <span>P{part.process}</span>
                                    </div>
                                ))}
                                {block.free > 0 && (
                                    <div className="seg seg-free" style={{ flexGrow: block.free }} title={`Free: ${block.free}`}>
                                        <span>{block.free}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
