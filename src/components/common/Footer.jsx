export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid #21262d',
      padding: '1.25rem 2rem',
      marginTop: '3rem',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: '8px',
    }}>
      <p style={{ fontSize:'12px', color:'#484f58' }}>
        Constech — Construction Site Inventory & Workflow Manager
      </p>
      <p style={{ fontSize:'12px', color:'#30363d' }}>
        React · Node.js · Express · MySQL
      </p>
    </footer>
  );
}