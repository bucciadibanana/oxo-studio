import PropTypes from "prop-types";

export function StudioCurtains({ prefix }) {
  return (
    <div className={`${prefix}-curtains`} aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => <span key={index} className={`${prefix}-curtain`} />)}
    </div>
  );
}

StudioCurtains.propTypes = { prefix: PropTypes.string.isRequired };

export function StudioPortals({ prefix }) {
  return (
    <div className={`${prefix}-portals`} aria-hidden="true">
      {Array.from({ length: 5 }, (_, index) => (
        <i key={index} style={{ inset: `${index * 7}%`, transform: `translateZ(${-index * 45}px)` }} />
      ))}
    </div>
  );
}

StudioPortals.propTypes = { prefix: PropTypes.string.isRequired };

export function StudioProgress({ prefix }) {
  return <i className={`${prefix}-progress`} aria-hidden="true" />;
}

StudioProgress.propTypes = { prefix: PropTypes.string.isRequired };
