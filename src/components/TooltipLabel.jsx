import { useState } from 'react';

const TooltipLabel = ({ text, tooltipText, style }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div 
      style={{ ...styles.container, ...style }}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <span style={styles.text}>{text}</span>
      {showTooltip && (
        <div style={styles.tooltip}>
          {tooltipText}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    position: 'relative',
    display: 'inline-block',
    cursor: 'help',
  },
  text: {
    borderBottom: '1px dashed #E43A96',
  },
  tooltip: {
    position: 'absolute',
    bottom: '100%',
    left: '50%',
    transform: 'translateX(-50%)',
    marginBottom: '8px',
    backgroundColor: '#24171F',
    color: '#FFEBF0',
    border: '1px solid #D1B3C4',
    padding: '8px 12px',
    borderRadius: '6px',
    fontSize: '12px',
    whiteSpace: 'pre-wrap',
    width: 'max-content',
    maxWidth: '250px',
    textAlign: 'center',
    zIndex: 100,
    boxShadow: '0 4px 10px rgba(36, 23, 31, 0.35)',
    pointerEvents: 'none',
  }
};

export default TooltipLabel;