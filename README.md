# web-starter

จุดเริ่มต้นของเว็บใหม่ทุกตัว: Next.js 16 static export ที่ผ่าน [design floor ADR-0007](https://github.com/bookchaowalit/architecture-docs/blob/main/design-floor/FLOOR.md) ทั้ง 12 กฎตั้งแต่ commit แรก

| มีให้แล้ว | ที่ไหน |
|---|---|
| Noto Sans/Serif Thai แบบ self-hosted, `lang="th"`, skip link | `app/layout.tsx`, `app/fonts/` |
| design-floor tokens + Tailwind v4 mapping (copy-in, ห้ามแก้) | `app/design-floor/` |
| ค่าสีและฟอนต์ของแอป (แก้ที่นี่ที่เดียว) | `app/app-theme.css`, บันทึกใน `DESIGN.md` |
| line-height ภาษาไทย ≥ 1.6 / หัวข้อ ≥ 1.3 แทนค่า default ของ Tailwind | `app/globals.css` |
| Sentry เฉพาะ error พร้อม scrubber (ตัด request, user, query, header) | `lib/sentry.ts`, `instrumentation-client.ts` |
| glob ≥ 14.0.7 override ใต้ Sentry bundler plugin (GHSA-3g3m-2fjr-6pw4, GHSA-g3hv-75wg-m249, GHSA-qxr8-q827-836c) | `package.json` `overrides` |
| CI: lint, typecheck, Vitest coverage ≥ 80 %, build, security scan, design floor | `.github/workflows/ci.yml` |
| Tests: หน้า, layout, และไฟล์ design-floor ที่ vendor มายังไม่ถูกแก้ | `tests/` |

## Start a new app

1. GitHub: **Use this template** → ตั้งชื่อ repo (หรือ `gh repo create bookchaowalit/<name> --template bookchaowalit/web-starter --public --clone`)
2. แก้ `name` ใน `package.json` และค่าใน `lib/site.ts`
3. ตั้งสีใน `app/app-theme.css` แล้วเขียนค่าเดียวกันลงตาราง Tokens ใน `DESIGN.md` (contrast ข้อความ ≥ 4.5:1)
4. เขียน `PRODUCT.md` (ใคร ปัญหาอะไร สำเร็จวัดยังไง) และแทนเนื้อหาใน `app/page.tsx`
5. เพิ่ม route ใหม่ทุกหน้าลงใน `design-floor.json` `routes`
6. Sentry: สร้าง project แล้วใส่ `NEXT_PUBLIC_SENTRY_DSN` ใน Vercel (ว่าง = ปิด)
7. Vercel: push เข้า `main` แล้วรอ CI เขียวก่อน จึง import repo ใน Vercel (การ import จาก dashboard สร้าง production deployment แรกทันทีจาก `main` โดยไม่ผ่าน job `deploy` จึงต้องเป็น commit ที่ CI ผ่านแล้ว) จากนั้นตั้งค่าตามหัวข้อ [Deploy](#deploy): ทุก push ถัดไปเข้า `main` ขึ้น production หลัง CI ผ่านทั้งสาม job เท่านั้น ส่วน branch อื่นยังได้ preview ตามปกติ

```bash
npm install
npm run dev
```

## Deploy

`vercel.json` ปิด Git auto-deploy ของ `main` (`git.deploymentEnabled.main: false`) แล้ว job `deploy` ใน `ci.yml` เรียก [`deploy-vercel.yml`](https://github.com/bookchaowalit/platform-ci-workflows/blob/main/.github/workflows/deploy-vercel.yml) v1.6.11 หลัง `web`, `security` และ `design-floor` ผ่านบน push เข้า `main`: สร้าง production deployment ของ commit นั้น รอจน READY ยืนยันว่าโดเมนของ `PRODUCTION_URL` เสิร์ฟ deployment ใหม่จริง แล้ว smoke test ที่ `PRODUCTION_URL` (ต้องตอบ 2xx เอง redirect 3xx ถือว่าล้ม) ถ้าล้มจะบอกคำสั่ง rollback ไป deployment ที่ production เสิร์ฟอยู่ก่อน deploy ใน job summary

ถ้ายังไม่ตั้ง `CD_DEPLOY` job `deploy` จะ skip และ `main` จะไม่ขึ้น production เลย; ถ้าตั้ง `CD_DEPLOY=true` แต่ขาดค่าข้างล่าง job `deploy-config` จะแดงก่อนสร้าง deployment แอปใหม่ต้องตั้งใน GitHub repo (Settings → Secrets and variables → Actions):

| ชนิด | ชื่อ | ค่า |
|---|---|---|
| variable | `CD_DEPLOY` | `true` เมื่อพร้อม deploy (ไม่ตั้ง = skip) |
| variable | `VERCEL_PROJECT_ID` | `prj_...` (Vercel → Project → Settings → General) |
| variable | `VERCEL_TEAM_ID` | `team_...` หรือว่างถ้าเป็นบัญชีส่วนตัว |
| variable | `PRODUCTION_URL` | URL production ที่ต้องตอบ 2xx หลัง deploy เช่น `https://example.com/`; host ต้องเป็นโดเมน production ของโปรเจกต์ Vercel นี้ (`<project>.vercel.app` หรือ custom domain ที่ผูกไว้) ไม่งั้น deploy ล้มที่ขั้น Confirm production serves it |
| variable | `HEALTH_EXPECT` | (ไม่บังคับ) ข้อความที่หน้านั้นต้องมี ว่าง = ตรวจแค่ status |
| secret | `VERCEL_TOKEN` | Vercel token ที่จำกัด scope แค่ team ของโปรเจกต์ |

repo `web-starter` เองไม่ได้ต่อ Vercel จึงไม่ตั้งค่าเหล่านี้ และ job `deploy` จะ skip เสมอ

**ก่อน deploy ครั้งแรก** (เจอตอนทดลองแอป `web-starter-trial`, 2026-12-07):

- Vercel → Project → Settings → Build and Deployment: ตั้ง Framework Preset เป็น **Next.js** ถ้า project ยังไม่เคย deploy (เช่น สร้างผ่าน API/MCP แบบไม่ deploy) ไม่งั้น job `deploy` ได้ HTTP 400 `missing_project_settings`
- Vercel → Project → Settings → Deployment Protection: ถ้า team ตั้งค่าเริ่มต้นเป็น Vercel Authentication แบบ "All Except Custom Domains" ให้เปลี่ยนเป็น **Standard Protection** หรือใช้ custom domain ไม่งั้น `PRODUCTION_URL` บน `*.vercel.app` ตอบ 401 และ smoke ล้ม
- `VERCEL_TOKEN`: สร้าง token แยกต่อแอป จำกัด scope แค่ project นั้น ถ้า scope ไม่ถึง job `deploy` ล้มที่ step Record the live deployment ด้วย 403

**Private repo:** ใช้ job `deploy` ได้เหมือนกัน เมื่อย้ายทุก job ไป self-hosted runner ตามหัวข้อ [Private repo](#private-repo) (design floor รันใน CI บน runner นั้นได้ตั้งแต่ 2026-12-07, platform-ci-workflows G3)

ข้อจำกัดเดิมของ `deploy-vercel.yml` v1.6.6 (ไม่ยืนยันว่าโดเมน production ชี้ deployment ใหม่, รับ redirect 3xx, rollback hint อาจชี้ build ที่ไม่เคยรับ traffic) แก้แล้วใน v1.6.11 (platform-ci-workflows G10–G12); ยังควรตั้ง `HEALTH_EXPECT` เสมอ เพื่อให้ smoke test ตรวจเนื้อหาของแอปจริง

## Legal kit (privacy, terms, footer)

`/privacy` และ `/terms` สร้างจาก `lib/legal.ts` (PDPA: ผู้ควบคุมข้อมูล ข้อมูลที่เก็บ วัตถุประสงค์และฐานกฎหมาย ผู้รับข้อมูลและการส่งไปต่างประเทศ ระยะเวลาเก็บ สิทธิ ความปลอดภัย) และทุกหน้าจบด้วย `app/site-footer.tsx` (ความเป็นส่วนตัว · ข้อกำหนด · สถานะระบบ · ติดต่อ)
แอปที่มีอยู่แล้ว: copy `lib/legal.ts`, `app/legal-page.tsx`, `app/privacy/`, `app/terms/`, `app/site-footer.tsx` และ `tests/legal.test.tsx` เข้าไป แล้วแก้ค่า `legal` (ข้อมูลที่เก็บ ผู้รับข้อมูล `paid`) ให้ตรงกับแอป ข้อความเป็น baseline ภาษาง่าย ไม่ใช่คำแนะนำทางกฎหมาย เจ้าของต้อง sign off ถ้อยคำ

## Checks (เหมือน CI)

```bash
npm run lint && npm run typecheck && npx vitest run --coverage && npm run check
# The checker lives in platform-ops-cli. Without SOLO_ARCHITECTURE_TOOLS the empire helper finds (or
# clones) it, also from a worktree, and the checkout is updated (an older one may predate architecture/).
if [ -z "${SOLO_ARCHITECTURE_TOOLS:-}" ]; then
  OPS="$(python3 ~/bookchaowalit-empire/infra/scripts/github/repo-path.py bookchaowalit/platform-ops-cli --clone)" \
    && git -C "$OPS" pull --ff-only && SOLO_ARCHITECTURE_TOOLS="$OPS/architecture"
fi
TOOLS="${SOLO_ARCHITECTURE_TOOLS:?platform-ops-cli not found: see the helper message above}"
# One-time: its own dependencies and Chromium. A fresh Linux machine also needs the system libraries:
# (cd "$TOOLS/design-floor" && npx playwright install-deps chromium) with sudo; without sudo (WSL) see
# "Run the tests here" in "$TOOLS/design-floor/README.md".
(cd "$TOOLS/design-floor" && npm ci && npx playwright install --only-shell chromium)
node "$TOOLS/design-floor/check.mjs" --config design-floor.json
```

UI change ทุกครั้ง: รัน `ui_review.mjs` ที่ 320/375/768/1024/1440 ดูทุกภาพ แล้ว `ui_signoff.py` ก่อน push (hook จะ block ถ้ายังไม่ sign off)

## ถ้าแอปต้องมี server

ลบ `output: 'export'` ใน `next.config.ts`, เปลี่ยน `start` เป็น `next start -p 3000` และเปลี่ยน `design-floor.json`:

```json
"target": { "serve": ["npm", "run", "start"], "url": "http://127.0.0.1:3000/", "timeoutSeconds": 120 }
```

## Private repo

private repo ไม่ใช้ runner ของ GitHub (CI hosting policy) ให้ทำสองอย่าง:

1. ขอ owner เพิ่ม repo เข้า runner บน Fedora: เพิ่มบรรทัด `<ชื่อ>=https://github.com/bookchaowalit/<repo>` ใน `platform-ops-cli` `infra/ci-runner/local/runners.txt` แล้วรัน `run.sh up` ทั้งสอง instance (README ของ `infra/ci-runner`) ถ้าไม่มี runner job จะค้างคิวจนถูกยกเลิก
2. ให้ทุก job ใน `ci.yml` ใช้ runner นั้น รวม `deploy-config` ที่เขียน `runs-on: ubuntu-24.04` ไว้ image ของ runner มี library ของ Chromium แล้ว design floor จึงใช้ `install-browser-deps: false` ส่วน `deploy` ใช้ได้ตามเดิม (jq, curl มีใน image)

```yaml
  web:
    with:
      runner: '["self-hosted","linux","x64","railway"]'
      # ...ค่าเดิม
  security:
    with:
      runner: '["self-hosted","linux","x64","railway"]'
  design-floor:
    with:
      runner: '["self-hosted","linux","x64","railway"]'
      install-browser-deps: false
      build-command: NEXT_TELEMETRY_DISABLED=1 npm run build
  deploy-config:
    runs-on: [self-hosted, linux, x64, railway]
  deploy:
    with:
      runner: '["self-hosted","linux","x64","railway"]'
      # ...ค่าเดิม
```

ตัวอย่างที่ใช้จริง: `finance-suite-web` (design floor บน runner นี้ผ่านครั้งแรก 2026-12-07)

## อัปเดตไฟล์ design-floor

copy `tokens.css` และ `tailwind/v4.css` เวอร์ชันใหม่จาก `platform-ops-cli/architecture/design-floor/` ทับของเดิมทั้งไฟล์ อ่าน `CHANGELOG.md` ที่นั่นก่อน (major = เปลี่ยนชื่อ token)
