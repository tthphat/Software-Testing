---
name: api-testing-generator
description: Disciplined AI-driven API Test Generator and Quality Gate for EShop SUT (CSC13003 HW06). Guides step-by-step test case generation (>=35/API across Domain, State Transitions, Security SEC-01..07, Schema), human audit (VALID/INVALID/INCOMPLETE), manual extension (>=5/API), Postman Collection compilation with X-Student-Id pre-request header, and Newman/CI-CD verification.
---

# API Testing Generator Skill (CSC13003 HW06)

## Architecture & Design Reference
This skill implements the 5-stage hybrid pipeline documented in:
- Architecture Diagram (self-drawn): `HW6/diagrams/api-test-generator.png`
- Pseudocode: `HW6/diagrams/api-test-generator-pseudocode.md`

---

## Strict Rules

1. **SUT Immutability Rule (Strict Zero-Modification Policy):**
   - **NEVER** edit, patch, refactor, or commit any file inside `eshop-sut/`.
   - Treat `eshop-sut/api_specification.md`, `eshop-sut/backend/server.js`, and `eshop-sut/backend/database.js` as read-only references for spec parsing and bug root-cause analysis.
2. **No Single Generic Prompt (§2):**
   - **NEVER** generate all test cases with one prompt. Always execute the 4 branches in `templates/prompt-templates.md` step-by-step.
3. **Anti-AI-Cheat Constraints (§11):**
   - Every Postman/Newman request **must** inject `X-Student-Id: {{studentId}}` (`23120319`) via a Collection-level Pre-request Script with `console.log(...)`.
   - Newman execution **must** target `http://localhost:3000` (or `127.0.0.1:3000`).
   - Do **not** fabricate Newman HTML outputs or GitHub Action logs.

---

## 5-Stage Execution Workflow

### Stage 1: Spec Parsing
Read `eshop-sut/api_specification.md` for each selected feature (`FR-01`, `FR-08`, `FR-12`) and extract:
- HTTP Method & Path
- Request body / query / path parameters & constraints
- Authentication & RBAC role requirements (`guest`, `user`, `admin`)
- State machine rules (`FR-10`: `pending -> confirmed -> shipping -> delivered`, plus `canceled` rules)
- Expected response schemas & status codes

### Stage 2: 4-Branch Disciplined AI Generation (Target >= 35 TCs / API)
Use the 4 prompt templates in `templates/prompt-templates.md` separately:
1. **Branch 1 — Domain Partitioning:** Equivalence Partitioning (EP) & Boundary Value Analysis (BVA) on every field.
2. **Branch 2 — State Transitions:** Valid transitions, illegal state skips, and invalid cancel operations (`FR-10`).
3. **Branch 3 — Security (`SEC-01..07`):** SQL Injection, IDOR, Broken Access Control / Role Escalation, Missing/Invalid JWT, Price/Amount Tampering, Sensitive Data Exposure.
4. **Branch 4 — Schema Validation:** Status code, required JSON keys, data types, error structure.

### Stage 3: Rule-Based Normalization & Postman Compilation
Save normalized test cases per API as JSON (`HW6/test-cases/fr01_cases.json`, `fr08_cases.json`, `fr12_cases.json`), then run:
```powershell
node .agents/skills/api-testing-generator/scripts/build_postman_collection.mjs --input HW6/test-cases --out HW6/postman/EShop_HW06_Collection.json --student-id 23120319
```
Then validate the entire suite with the Quality Gate:
```powershell
node .agents/skills/api-testing-generator/scripts/validate_api_suite.mjs --cases HW6/test-cases --collection HW6/postman/EShop_HW06_Collection.json
```

### Stage 4: Human-in-the-Loop Audit & Extension
1. Audit every AI-generated test case against `api_specification.md` and label it `VALID`, `INVALID`, or `INCOMPLETE` with technical reasoning. Fix all `INVALID` / `INCOMPLETE` cases.
2. Manually add **`>= 5` advanced test cases per API** (focusing on Security & State Transitions that AI missed) and explain why AI missed them.
3. Create a Git commit after each step (`generate`, `audit`, `extend`, `execute`) per §12.

### Stage 5: Execute with Newman, Report Bugs & CI/CD
1. Start SUT backend (`node server.js` on port `3000`).
2. Run Newman against `http://localhost:3000` with `templates/postman-env.template.json` (copied to `HW6/postman/EShop_Local.postman_environment.json`) and export HTML report (`newman-reporter-htmlextra`).
3. Triage failures into genuine bugs, log GitHub Issues with screenshots, and integrate Newman into GitHub Actions (2 sample commits: 1 PASS, 1 FAIL).

