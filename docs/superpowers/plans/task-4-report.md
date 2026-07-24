# Task 4 Report: UI - Save Flow and Flow Menu (Set Active)

## What Was Implemented
- Added `saveFlow` function and a "Save as Template" button positioned at top-right of `FlowCanvas.js` to save the current nodes and edges layout as a flow template via `POST /api/flows`.
- Created `FlowsModal.js` component to list all saved flow templates (`GET /api/flows`) and allow users to compile and set active any template (`POST /api/flows/compile`).
- Updated `SidebarLeft.js` to integrate `FlowsModal` triggered via the Design tool button (`icon: "design"`), excluding it from standard popup menus.

## Files Changed
- `frontend/src/components/FlowCanvas.js`
- `frontend/src/components/FlowsModal.js` (Created)
- `frontend/src/components/SidebarLeft.js`

## Self-Review Findings
- Next.js Turbopack build succeeded with 0 errors (`npm run build`).
- Dark mode glassmorphism UI styling is consistent with existing modal components.

## Issues or Concerns
- None.
