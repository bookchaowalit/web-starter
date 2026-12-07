# 01 — Business process (As-Is / To-Be)

web-starter คือ GitHub template สำหรับเริ่มเว็บใหม่ทุกตัวของ owner: Next.js 16 static export ที่ผ่าน design floor ADR-0007, มีฟอนต์ไทย self-hosted, Sentry แบบ scrub, legal kit (privacy / terms) และ CI มาตรฐานตั้งแต่ commit แรก ผู้ใช้คือ owner และ agent ที่สร้างแอปใหม่

Last reviewed: 2026-12-07 · base commit `74f50b6`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart TD
  NEW["owner / agent: Use this template (gh repo create --template)"] --> RENAME["edit package.json name + lib/site.ts"]
  RENAME --> THEME["app/app-theme.css colors + DESIGN.md Tokens table"]
  THEME --> PROD["write PRODUCT.md, replace app/page.tsx"]
  PROD --> LEGAL["edit lib/legal.ts: data, purposes, recipients, paid"]
  LEGAL --> SIGN["owner signs off this app's legal wording"]
  SIGN --> ROUTES["every new page: one main id=main-content, route in design-floor.json, test in tests/"]
  ROUTES --> SDSN["optional: create Sentry project, set NEXT_PUBLIC_SENTRY_DSN in Vercel (skip = off)"]
  SDSN --> LOCAL["local checks: lint, typecheck, vitest coverage, npm run check, design-floor check.mjs"]
  LOCAL --> UI["UI review at 320/375/768/1024/1440 + ui_signoff.py"]
  UI --> PR["PR to main"]
  UI --> PUSH["push to main"]
  PR --> CIW["ci.yml: ci-node (require-tests, coverage 80)"]
  PR --> CIS["ci.yml: security.yml"]
  PR --> CIF["ci.yml: design-floor.yml on out/"]
  PUSH --> CIW
  PUSH --> CIS
  PUSH --> CIF
  PR -.->|"repo imported into Vercel (README step 7)"| PREV["Vercel preview deploy (Git integration; main excluded by vercel.json)"]
  CIW --> GATE{"push to main, all three jobs pass, vars.CD_DEPLOY == 'true'?"}
  CIS --> GATE
  CIF --> GATE
  GATE -->|no| SKIP["deploy job skipped: main does not reach production"]
  GATE -->|yes| VC["deploy job: deploy-vercel.yml v1.6.11: deploy this commit, wait READY, confirm the production domain serves it, smoke PRODUCTION_URL (2xx only), rollback hint on failure"]
  VC --> SENTRY["runtime: Sentry errors only, scrubbed (DSN empty = off)"]
  VC --> FOOT["home, /privacy, /terms: SiteFooter to privacy, terms, status, contact (404 page has none)"]
```

Sources: `README.md` §Start a new app, §Deploy, §Legal kit, §Checks, `.github/workflows/ci.yml`, `vercel.json`, `next.config.ts` (`output: 'export'`), `package.json` scripts, `design-floor.json`, `lib/site.ts`, `lib/legal.ts`, `lib/sentry.ts`, `instrumentation-client.ts`, `app/site-footer.tsx`, `app/page.tsx`, `app/legal-page.tsx`, `app/not-found.tsx`, `app/layout.tsx`, `AGENTS.md`

ข้อเท็จจริงจากโค้ด:

- `ci.yml` pin reusable workflow ทั้งสี่ตัว (`ci-node`, `security`, `design-floor`, `deploy-vercel`) ที่ `v1.6.11` (`3c5e728`) (G5, 2026-12-07; ก่อนหน้า `v1.6.6` `493a7f5` ตั้งแต่ G1, 2026-12-06; จาก v1.6.6 ถึง v1.6.11 เปลี่ยนแค่ `deploy-vercel.yml`); ไฟล์ `ci-node.yml` และ `design-floor.yml` ที่ v1.6.6 เหมือนกับ pin เดิม (v1.1.1, v1.5.11) ทุกไบต์ และ checker ของ design floor pin แยกด้วย `FLOOR_REF` ในไฟล์นั้น จึงไม่มีพฤติกรรมเปลี่ยน
- production deploy อยู่ใน `ci.yml` job `deploy` (`deploy-vercel.yml` v1.6.11) ซึ่ง `needs: [web, security, design-floor]` และรันเฉพาะ push เข้า `main` ที่ตั้ง `vars.CD_DEPLOY == 'true'`; `vercel.json` ปิด Git auto-deploy ของ `main` ส่วน branch อื่นยังได้ preview ตามปกติ (G2, 2026-12-06)
- repo `web-starter` เองไม่มี Vercel project, deployment, secret หรือ variable (ตรวจ GitHub API 2026-12-06) job `deploy` จึง skip เสมอใน repo นี้
- `concurrency` ยกเลิก run เก่าเฉพาะ PR: push ใหม่เข้า `main` ไม่ตัด deploy ที่กำลังรัน
- `lib/legal.ts` และ README §Legal kit: ถ้อยคำเป็น baseline ภาษาง่าย ไม่ใช่คำแนะนำทางกฎหมาย เจ้าของต้อง sign off ถ้อยคำที่ปรับให้แต่ละแอปก่อนเผยแพร่
- `AGENTS.md`: ทุกหน้าใหม่ต้องมี `<main id="main-content">` หนึ่งอัน, route ใน `design-floor.json` และ test ใน `tests/`
- Sentry เปิดได้เมื่อสร้าง project และตั้ง `NEXT_PUBLIC_SENTRY_DSN` ใน Vercel (README ขั้น 6); ไม่ตั้ง = ปิด
- `SiteFooter` ใส่ใน `app/page.tsx` และ `app/legal-page.tsx` (privacy, terms) เท่านั้น; `app/layout.tsx` ไม่ได้ใส่ให้ทุกหน้า และ `app/not-found.tsx` ไม่มี footer
- `design-floor.json` ใช้ `"floor": "1.0.0"` และ `target.static: out`
- README §Private repo: private repo ต้องรัน design floor ในเครื่อง เพราะ self-hosted runner ยังไม่มี library ของ Chromium

## To-Be (owner อนุมัติ 2026-12-06: G1)

> **Approved by the owner 2026-12-06.** ร่างตาม owner decision 2026-11-28; ส่วนที่ยังไม่ทำ (pin ทุก workflow ที่ v1.6.6, แอปทดลองหนึ่งตัวตามเกณฑ์ยอมรับ) ลงมือได้

แอปใหม่ทุกตัวที่สร้างจาก template ได้ของสามอย่างนี้ตั้งแต่ commit แรก:

1. **Reusable CI pin ที่ release เดียว `v1.6.6`** (**ทำแล้ว 2026-12-06**): `ci-node.yml`, `security.yml`, `design-floor.yml` และ `deploy-vercel.yml` ชี้ commit `493a7f5` (v1.6.6) ทั้งหมด เดิม `ci-node` อยู่ `v1.1.1` และ `design-floor` อยู่ `v1.5.11` แต่ `git diff` ของสองไฟล์นี้ถึง v1.6.6 ว่าง จึงย้ายโดยพฤติกรรมไม่เปลี่ยน ผลคืออ่านและอัปเกรดทีเดียวทั้งชุด; Renovate / Dependabot เสนอ release ถัดไปเป็น PR เดียว
2. **ขั้น deploy-smoke**: production deploy ผ่าน job `deploy` หลังสาม job ผ่าน แล้ว smoke `PRODUCTION_URL` (2xx และ `HEALTH_EXPECT` ถ้าตั้ง) ล้ม = job แดงพร้อมคำสั่ง rollback (**ทำแล้วใน G2**; แอปเปิดใช้ด้วย `CD_DEPLOY=true`)
3. **Design floor 12/12**: ทุก route ใน `design-floor.json` ผ่านครบ 12 กฎที่ 5 ความกว้าง ทั้งใน CI และในเครื่อง; route ใหม่ที่ไม่อยู่ใน `design-floor.json` ถือว่าไม่ผ่าน (template วันนี้ผ่าน 12/12 แล้ว เป้าคือรักษาไว้และให้แอปลูกเริ่มที่ 12/12)

```mermaid
flowchart TD
  NEW["Use this template"] --> CFG["set name, theme, PRODUCT.md, legal wording (owner sign-off)"]
  CFG --> VARS["set CD_DEPLOY, VERCEL_PROJECT_ID, VERCEL_TEAM_ID, PRODUCTION_URL, VERCEL_TOKEN"]
  VARS --> PUSH["push to main"]
  PUSH --> CI["ci-node + security + design-floor, all @v1.6.11"]
  CI --> FLOOR{"design floor 12/12 on every route?"}
  FLOOR -->|no| RED["CI red: no deploy"]
  FLOOR -->|yes| DEP["deploy-vercel @v1.6.11: deploy this commit, confirm the domain serves it"]
  DEP --> SMOKE{"smoke PRODUCTION_URL 2xx (+ HEALTH_EXPECT)?"}
  SMOKE -->|no| RB["job red + rollback command in summary"]
  SMOKE -->|yes| LIVE["production = this commit"]
```

เกณฑ์ยอมรับ: `ci.yml` มี `uses:` ทุกตัวที่ `@493a7f5…` (v1.6.6); แอปทดลองหนึ่งตัวจาก template push เข้า `main` แล้วเห็น job `deploy` READY + smoke ผ่าน; design-floor report 12/12 ทุก route

ยังไม่ร่างในนี้: legal sign-off ของถ้อยคำ baseline (Open questions)

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | ไม่มี To-Be ที่เขียนไว้สำหรับตัว starter (เช่น เวอร์ชัน workflow ที่ต้อง pin, ขั้น deploy-smoke, legal sign-off) → owner กำหนด To-Be; owner ตัดสิน 2026-11-28: claude ร่าง To-Be (pin reusable CI ที่ v1.6.6, ขั้น deploy-smoke, design floor 12/12) แล้ว owner อนุมัติ; owner อนุมัติร่าง 2026-12-06 (§To-Be); pin ทุก workflow ที่ v1.6.6 แล้ว 2026-12-06; แอปทดลอง `bookchaowalit/web-starter-trial` ผ่านเกณฑ์ยอมรับ 2026-12-07: commit `d0fba00` ขึ้น production ผ่าน job `deploy` (Vercel `dpl_9uDjk8CJxQzWNaWKUVqHdFhJNfw3` READY, smoke `https://web-starter-trial.vercel.app/` 200 + `HEALTH_EXPECT` ผ่าน) และ design floor 12/12 ทุก route ที่ 5 ความกว้าง (failed 0, waived 0) | done | claude | `PRODUCT.md` (แม่แบบ); web-starter-trial CI run 47781608819 (attempt 4) |
| G2 | Vercel deploy เมื่อ push โดยไม่รอ CI → ให้ production deploy รอ `ci.yml` ผ่านหรือไม่ (เช่น ตั้งให้ Vercel รอ check); owner ตัดสิน 2026-11-28: ใช่ เฉพาะ template (แอปเดิมไม่เปลี่ยน): ใช้ `deploy-vercel.yml` ของ platform-ci-workflows (G1 ที่นั่น) ให้ deploy หลังทั้งสาม job ใน `ci.yml` (`web`, `security`, `design-floor`) ผ่านบน push เข้า `main` (ตัวอย่าง caller ใน `deploy-vercel.yml` รอแค่ `web` กับ `security`); ก่อนใช้ต้องปิด Vercel Git auto-deploy ของ `main` (`git.deploymentEnabled.main: false` ใน `vercel.json`) ไม่งั้น push เข้า `main` ยัง deploy ก่อน CI ผ่านและอาจ deploy ซ้ำ | done | claude | `.github/workflows/ci.yml` job `deploy`; `vercel.json`; `README.md` §Deploy (inputs + secret) (2026-12-06) |
| G3 | As-Is ลากลูกศรจาก `push / PR to main` ไป Vercel ทั้งที่ PR เริ่มแค่ CI ส่วน production deploy มาจาก push เข้า `main` → แยกสองทางเมื่อแก้ diagram ครั้งถัดไป (Codex review 2026-11-28, จดไว้แทนการวาดใหม่ตามที่ owner สั่ง) | done | claude | `.github/workflows/ci.yml`; `README.md:24`; As-Is แยก PR (CI + preview) กับ push เข้า `main` (CI → deploy job) แล้ว 2026-12-06 |
| G4 | As-Is มีทางจาก push ไป Vercel deploy โดยไม่บอกว่าต้อง import repo เข้า Vercel ก่อน (README ขั้น 7) → ระบุเงื่อนไขบนลูกศร (Codex review 2026-11-28, จดไว้แทนการวาดใหม่ตามที่ owner สั่ง) | done | claude | `README.md:24`; ลูกศร preview ระบุ "repo imported into Vercel (README step 7)" แล้ว 2026-12-06 |
| G5 | job `deploy` เรียก `deploy-vercel.yml` v1.6.6 ซึ่งยังไม่ยืนยันว่า production domain ชี้ deployment ใหม่, รับ redirect เมื่อไม่ตั้ง `HEALTH_EXPECT` และ rollback hint อาจชี้ build ที่ไม่เคยรับ traffic → pin release ที่แก้แล้วเมื่อ platform-ci-workflows G10–G12 ปิด (Codex review 2026-12-06) → pin `v1.6.11` (`3c5e728`) ทั้งสี่ workflow 2026-12-07; ทดลองกับ web-starter-trial run 47788666678: Confirm production serves it เห็น `web-starter-trial.vercel.app` เสิร์ฟ deployment ใหม่ และ smoke ผ่าน | done | claude | `.github/workflows/ci.yml` job `deploy`; `README.md` §Deploy |
| G6 | private app ใช้ job `deploy` ไม่ได้ เพราะ `needs: design-floor` แต่ private repo รัน design floor ในเครื่อง → รอ CI design floor บน self-hosted runner ที่มี Chromium (platform-ci-workflows G3) (Codex review 2026-12-06) → แก้แล้ว 2026-12-07: platform-ci-workflows G3 done (runner บน Fedora มี library ของ Chromium, finance-suite-web รัน design floor ใน CI ผ่าน) README §Private repo บอกขั้นตอนเพิ่ม runner และ snippet ให้ทุก job รวม `deploy-config` และ `deploy` ใช้ self-hosted runner | done | claude | `README.md` §Deploy, §Private repo |
| G7 | แอปทดลอง (G1) เจอสองอย่างที่ README ไม่ได้บอก: ค่าเริ่มต้นของ team ป้องกัน production `*.vercel.app` ด้วย Vercel Authentication จน smoke ได้ 401 และ project ที่สร้างโดยยังไม่เคย deploy ไม่มี framework จน `deploy-vercel.yml` ได้ HTTP 400 `missing_project_settings` → บันทึกใน README §Deploy แล้ว; แก้ที่ต้นทางใน platform-ci-workflows G13 แล้ว (`v1.6.10`: deploy ส่ง `skipAutoDetectionConfirmation=1`) และ web-starter pin `v1.6.11` (G5) 2026-12-07; ส่วน Vercel Authentication เป็นค่าของ team ต้องตั้งเองตาม README | done | claude | `README.md` §Deploy (2026-12-07) |

## Open questions

- ถ้อยคำ baseline ของ starter เองใน `lib/legal.ts` owner sign off แล้วหรือไม่ (ไฟล์เขียนว่า "the owner signs off the wording"; แยกจากการ sign off ถ้อยคำของแต่ละแอปในแผนภาพ) [ต้องยืนยัน]
- private repo จะรัน design floor ใน CI ได้เมื่อ runner image มี library ของ Chromium (ดู platform-ci-workflows `README.md` §Design floor)
