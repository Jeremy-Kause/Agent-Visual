### Task 2: Canvas Node Integration

**Files:**
- Modify: `frontend/src/components/FlowCanvas.js`

**Interfaces:**
- Consumes: `window.__flowAddNode(payload)`

- [ ] **Step 1: Update `__flowAddNode` payload handling**
In `frontend/src/components/FlowCanvas.js`:
Change `window.__flowAddNode = (toolId) => {` to:
```javascript
window.__flowAddNode = (payload) => {
    let type = typeof payload === 'string' ? payload : payload.type;
    let label = typeof payload === 'string' ? payload : payload.name;
    let id = `${type}-${Date.now()}`;
    const newNode = {
      id: id,
      type: 'custom',
      position: { x: Math.random() * 200 + 100, y: Math.random() * 200 + 100 },
      data: { type: type, label: label, status: "idle" },
    };
    setNodes((nds) => nds.concat(newNode));
};
```

- [ ] **Step 2: Commit**
```bash
git add frontend/src/components/FlowCanvas.js
git commit -m "feat: handle object payloads in __flowAddNode for dynamic labels"
```
