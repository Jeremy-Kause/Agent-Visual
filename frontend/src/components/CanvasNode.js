"use client";

export default function CanvasNode({ node }) {
  const { id, type, title, badge, icon, fields, status, x, y } = node;

  return (
    <div
      className={`node node-${type}`}
      style={{ left: x, top: y }}
      role="group"
      aria-label={`${title} node`}
    >
      {/* Input port */}
      <span className="port in" title="Input" />

      {/* Header */}
      <div className="node-head">
        <div className="node-icon">{icon}</div>
        <span className="node-title">{title}</span>
        <span className="node-chip">{badge}</span>
      </div>

      {/* Subtle divider */}
      <div className="node-divider" />

      {/* Body */}
      <div className="node-body">
        {fields.map((f) => (
          <div className="node-row" key={f.label}>
            <span className="node-label">{f.label}</span>
            <span className="node-val">{f.value}</span>
          </div>
        ))}
        {node.lastMessage && (
          <div className="node-row" style={{ marginTop: 4 }}>
            <span className="node-label" style={{ color: "var(--blue)" }}>Log</span>
            <span className="node-val" style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={node.lastMessage}>
              {node.lastMessage}
            </span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="node-foot">
        <div className="node-status-row">
          <span className={`status-pip ${status}`} />
          <span className="status-txt">{status}</span>
        </div>
        <span className="node-id">{id}</span>
      </div>

      {/* Output port */}
      <span className="port out" title="Output" />
    </div>
  );
}
