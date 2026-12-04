export function Footer({ collegeName }) {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div>
          <strong style={{ color: '#fff' }}>
            {collegeName || 'College Combinator'}
          </strong>
          <div style={{ marginTop: 4, color: '#9fb0cb' }}>
            Separate React Frontend + Python FastAPI Backend • Pluggable Personal Database
          </div>
        </div>
        <div style={{ color: '#9fb0cb' }}>
          Admissions Office • admissions@collegecombinator.edu • Mon–Sat, 9:00 AM – 6:00 PM
        </div>
      </div>
    </footer>
  );
}
