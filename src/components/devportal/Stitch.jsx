/* What joins one chapter to the next: a sentence on why the next step
   followed, and the name of what was just finished, riding on the pipe
   (Pipe.jsx) as it crosses into the next chapter. */

export default function Stitch({ made, children }) {
  return (
    <div className="dpx-stitch">
      <div className="w">
        <p>{children}</p>
        <span className="made">{made}</span>
      </div>
    </div>
  );
}
