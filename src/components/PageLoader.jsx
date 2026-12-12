/* Shown while a page's code loads. Self-styled (see .pk-loader in bw.css) so
   it looks the same before any page theme is applied: white, the name, and a
   thin bar. */
export default function PageLoader() {
  return (
    <section className="pk-loader" aria-label="Loading" role="status">
      <p className="pk-loader-name">Prashant Kumar</p>
      <span className="pk-loader-bar" aria-hidden="true"><i></i></span>
    </section>
  );
}
