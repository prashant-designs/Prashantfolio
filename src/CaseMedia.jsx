/* Framed product media for a case study, with the explanation that rides
   under it - an icon, a claim, and the sentence that backs the claim.

   The Invoice case study does this with a callout baked into its own
   artwork, which works because that artwork was drawn in Figma on a white
   invoice. Everything else here is frames of a screen recording, so the
   annotation is markup: sharper than a bitmap, it reflows on a phone, and
   it can be edited without going back to Figma.

   Two variants, because the two kinds of case study on this site size
   media differently:

     beat  the media sits inside a pinned scene whose stage is a fixed
           height, so the image is capped by HEIGHT and the frame shrinks
           to fit it. A width-driven frame would push the annotation off
           the bottom of the stage.
     flow  the media sits in an ordinary scrolling section, so the image
           is capped by WIDTH and the section grows to whatever height it
           needs.

   `icon` is a node rather than a name so this file does not have to own
   an icon set - each case study passes its own glyph. */

import { useState } from 'react';
import IMG_SIZES from './img-sizes.json';

function Frame({ variant, eyebrow, note, icon, loading, ratio, children }) {
  return (
    <div className={`kbm kbm-${variant}`}>
      {eyebrow ? <span className="kbs-eyebrow">{eyebrow}</span> : null}
      <figure className={`kbm-frame media-ld${loading ? ' is-loading' : ''}`} style={loading && ratio ? { aspectRatio: ratio } : undefined}>
        {children}
        {note ? (
          <figcaption className={`kbm-note${icon ? '' : ' kbm-note-plain'}`}>
            {icon ? <span className="kbm-note-i" aria-hidden="true">{icon}</span> : null}
            <span className="kbm-note-t">
              <b>{note.title}</b>
              <span>{note.body}</span>
            </span>
          </figcaption>
        ) : null}
      </figure>
    </div>
  );
}

/* While a screen loads, its frame shows a light shimmer and a small spinner
   (media-ld in bw.css) instead of an empty dark box. */
export function Shot({ src, alt, eyebrow, note, icon, variant = 'beat', className = '' }) {
  const [done, setDone] = useState(false);
  const size = IMG_SIZES[src];
  return (
    <div className={`${variant === 'beat' ? 'kbs-wide ' : ''}${className}`.trim() || undefined}>
      <Frame variant={variant} eyebrow={eyebrow} note={note} icon={icon} loading={!done} ratio={size ? `${size[0]} / ${size[1]}` : undefined}>
        <img src={src} alt={alt} loading="lazy" onLoad={() => setDone(true)} onError={() => setDone(true)} />
      </Frame>
    </div>
  );
}

/* muted + loop + playsInline so it behaves like a gif and still autoplays
   on iOS. preload is metadata only: in a pinned scene the clip mounts when
   its beat is reached, and in a flowing section it sits below the fold, so
   neither should pull the whole file before anyone can see it. */
/* Each clip has a first-frame poster (<name>-poster.webp, made with ffmpeg),
   so the real screen shows straight away instead of a black box; the width
   and height reserve the frame at the recording's shape before anything loads. */
export function Clip({ src, eyebrow, note, icon, variant = 'beat', className = '' }) {
  const [done, setDone] = useState(false);
  return (
    <div className={`${variant === 'beat' ? 'kbs-wide ' : ''}${className}`.trim() || undefined}>
      <Frame variant={variant} eyebrow={eyebrow} note={note} icon={icon} loading={!done}>
        <video src={src} poster={src.replace(/\.mp4$/, '-poster.webp')} width="1920" height="1060" autoPlay muted loop playsInline preload="metadata" onLoadedData={() => setDone(true)} onError={() => setDone(true)} />
      </Frame>
    </div>
  );
}
