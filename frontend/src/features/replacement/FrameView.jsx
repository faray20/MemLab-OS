// The frames in memory right now, as boxes. The frame used in this step is highlighted.
export default function FrameView({ frames, touched, hit }) {
    return (
        <div className="frame-view" aria-label="Frames in memory">
            {frames.map((page, i) => {
                const isTouched = i === touched;
                const tone = isTouched ? (hit ? 'frame-hit' : 'frame-fault') : '';
                return (
                    <div key={i} className={`frame-box ${tone} ${page === null ? 'frame-empty' : ''}`}>
                        <span className="frame-name">Frame {i + 1}</span>
                        <span className="frame-page">{page === null ? '—' : page}</span>
                    </div>
                );
            })}
        </div>
    );
}
