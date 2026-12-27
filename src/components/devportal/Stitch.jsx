/* What joins one chapter to the next: a sentence, alone on the page, on why
   the next step followed. */

export default function Stitch({ children }) {
  return <div className="dpx-stitch w"><p>{children}</p></div>;
}
