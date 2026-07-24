### Task 3: UI - Add `sourceUrl` to Modals

**Files:**
- Modify: `frontend/src/components/SkillModal.js`
- Modify: `frontend/src/components/McpModal.js`

**Interfaces:**
- Consumes: Updated `/api/registry` POST endpoint.

- [ ] **Step 1: Modify `SkillModal.js`**

Add `const [sourceUrl, setSourceUrl] = useState("");` below `command` state.
In `handleSave`, include `sourceUrl` in the POST body:
`body: JSON.stringify({ name, command, type: "skill", sourceUrl })`
And clear it after save: `setSourceUrl("");`.

In the `tab === "add"` render block, add a new input field:
```javascript
<div>
  <label style={{ display: "block", marginBottom: 7, fontSize: 12, color: "#71717a", fontWeight: 600 }}>Source URL (GitHub Repo)</label>
  <input placeholder="https://github.com/user/repo" value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} style={{ width: "100%", padding: "10px 12px", background: "#09090b", color: "white", border: "1px solid #3f3f46", borderRadius: 8, fontSize: 13, boxSizing: "border-box" }} />
</div>
```

- [ ] **Step 2: Modify `McpModal.js`**

Repeat Step 1 entirely for `McpModal.js`, just change the placeholder to `"e.g. @modelcontextprotocol/server-sqlite"` and the label to `"Source Package / NPX"`.

- [ ] **Step 3: Verify Compilation**
Run `npm run build` in `frontend/`. Expected: success.

- [ ] **Step 4: Commit**
```bash
git add frontend/src/components/SkillModal.js frontend/src/components/McpModal.js
git commit -m "feat: add sourceUrl input to Registry modals"
```
