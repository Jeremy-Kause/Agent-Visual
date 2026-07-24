# Task 3 Report: UI - Add `sourceUrl` to Modals

## Implementation Summary
- Added `sourceUrl` state to `SkillModal` and `McpModal`.
- Included `sourceUrl` in POST requests to `/api/registry` for creating skills and MCP servers.
- Reset `sourceUrl` back to empty string after saving.
- Added labeled input fields for `sourceUrl` in the `+ Add New` tab for both modals matching dark mode / glassmorphism styling guidelines.

## Files Changed
- `frontend/src/components/SkillModal.js`
- `frontend/src/components/McpModal.js`

## Self-Review Findings
- Both input fields follow dark mode glassmorphism UI specs consistent with existing input fields (`#09090b` background, `#3f3f46` border, `#71717a` label).
- `npm run build` executed clean with zero TypeScript or Next.js build errors.

## Issues / Concerns
- None.
