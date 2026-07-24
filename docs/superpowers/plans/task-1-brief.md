### Task 1: Prisma Schema Updates

**Files:**
- Modify: `backend/prisma/schema.prisma`

**Interfaces:**
- Produces: Updated database schema for `RegistryTool` and new `FlowTemplate` model.

- [ ] **Step 1: Modify `schema.prisma`**

Open `backend/prisma/schema.prisma` and update/add:
```prisma
model RegistryTool {
  id        Int      @id @default(autoincrement())
  name      String   @unique
  command   String
  type      String
  sourceUrl String?
  createdAt DateTime @default(now())
}

model FlowTemplate {
  id          String   @id @default(uuid())
  name        String
  description String?
  nodes       String
  edges       String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

- [ ] **Step 2: Run Prisma Migration**

Run: `npx prisma migrate dev --name flow_orchestration` (Run inside the `backend` directory).
Expected: Migration successful and database updated.

- [ ] **Step 3: Commit**

```bash
git add backend/prisma/
git commit -m "feat: add FlowTemplate and sourceUrl to schema"
```
