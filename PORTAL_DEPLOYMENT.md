# 게임모음 사이트용 별도 배포

배포 브랜치: `s0-portal-anonymous`. 기존 Google 서비스에 병합하지 않는다.
기존 Vercel/Supabase는 유지하고 **새 Vercel + 새 Supabase**를 연결한다.
기존 `.env` 값으로 운영 서버를 대상으로 테스트하지 않는다. 기존 사용자 데이터는 복사하지 않는다.

## 동작과 저장

- Google 버튼 없이 Supabase 익명 Auth 계정을 자동 생성한다. 세션이 있으면 동일 UID를 사용한다.
- 정원·씨앗·가방·미션·스토리는 기존 `garden_saves`와 revision 충돌 처리로 저장한다.
- 로그아웃 버튼을 제공하지 않는다. 익명 세션의 접근권을 임의로 버리지 않는다.
- 서버 저장 여부와 별개로 브라우저 저장소의 인증 토큰이 필요하다. 데이터 삭제·시크릿 모드 종료·다른 기기/브라우저에서는 이전 진행을 복구할 수 없다. 설정 → 진행 저장에서 안내한다.
- 기존 Google 세션을 발견하면 임의로 지우거나 교체하지 않고 진입을 보류한다. 별도 Supabase와 접속 주소로 배포한다.
- 카페·공개 동의·읽기 전용 정원 방문·미션 규칙은 유지한다. 익명 사용자도 Auth UID와 RLS로 구분한다.
- 통계의 이용자는 사람/기기가 아닌 익명 UID 기준이다. 브라우저 데이터를 지우면 새 이용자로 집계될 수 있다.
- 문의는 답변 없이 전송할 수 있다. 익명 사용자에게 이메일 입력이나 답변받기를 요구하지 않는다.
- 기존 사진 확인 대상만 유지한다. 90개 미션에 사진 인증을 새로 추가하지 않는다.

## 새 Supabase 설정

1. 새 Supabase 프로젝트를 만든다. 기존 프로젝트와 REFERENCE ID가 다른지 확인한다.
2. `supabase/MIGRATIONS.md` 순서대로 기존 7개 마이그레이션을 새 DB에 적용한다.
   CLI 사용 시 새 프로젝트에만 `supabase link --project-ref <새 REF>` 후 예정 SQL을 확인한다.
3. **첫 게임 접속 전에** `supabase/portal/enable_anonymous.sql` 전체를 SQL Editor에서 실행한다.
   원래 서비스의 Google 전용 정책을 유지하기 위해 공통 migrations 폴더에 넣지 않았다.
   저장 행이 있고 portal 표시가 없는 DB에서는 오류로 중단한다. 기존 운영 DB에는 적용하지 않는다.
   CLI migration 이력만으로 이 별도 설정까지 적용되지는 않는다. 새 환경마다 이 단계를 확인한다.
4. Authentication 설정에서 **Anonymous sign-ins**를 켠다. Google OAuth 설정은 필요하지 않다.
5. Realtime publication에 `cafe_members`만 포함됐는지 확인한다.
6. Auth 가입 rate limit을 설정하고 소규모로 먼저 확인한다. CAPTCHA를 켜려면 현재 자동 가입 요청에 CAPTCHA 토큰을 전달하는 기능을 별도 구현해야 한다.
7. 팀 통계 권한은 새 프로젝트의 사용자 UUID로 새로 등록한다. 이전 프로젝트 UUID를 복사하지 않는다.

`has_google_session()`은 과거 SQL의 공통 검사 함수 이름이다. portal SQL은 본문만
익명 Auth 또는 Google 허용으로 바꾼다. 기존 RPC·RLS가 함께 적용되며 UID 검사·본인 행 제한·팀원 권한은 유지한다.
일반 anon API 키만으로 접근할 수 있게 바꾸는 SQL이 아니다. 테이블·열·보상 규칙은 추가하지 않는다.

## Vercel

1. Add New → Project → 같은 GitHub 저장소를 Import하고 이름을 별도로 지정한다.
2. Settings → Environments → Production → Branch Tracking을 `s0-portal-anonymous`로 지정한다.
3. Framework Vite, Build `npm run build`, Output `dist`, Node.js 22.x를 사용한다.
4. 새 프로젝트의 Production/Preview 환경 변수에 **새 Supabase의** 두 공개 값을 등록한다.
   - `EXPO_PUBLIC_SUPABASE_URL`
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY`
5. 배포 후 Source branch/commit이 이 브랜치인지 확인한다. 기존 프로젝트의 배포 브랜치는 변경하지 않는다.

## 선택 기능의 서버 함수

문의와 구형 사진 확인을 사용하려면 새 Supabase에 이 브랜치의 함수도 각각 배포한다.

```powershell
npx supabase functions deploy send-feedback --project-ref <새 REF>
npx supabase functions deploy verify-activity --project-ref <새 REF>
```

Secrets는 새 프로젝트에 따로 등록한다. 기존 기능별 설정 문서의 변수 이름을 따른다.
문의: `RESEND_API_KEY`, `FEEDBACK_FROM_EMAIL`, `FEEDBACK_TO_EMAIL`, `FEEDBACK_ALLOWED_ORIGINS`.
사진: `OPENAI_API_KEY`, `PHOTO_ALLOWED_ORIGINS` (선택: `OPENAI_VISION_MODEL`).
허용 Origin에는 새 Vercel 접속 주소를 등록한다. API 비밀 키는 Vercel 공개 환경 변수에 넣지 않는다.
메일 수신/발신 주소·Resend 키, OpenAI 키와 허용 Origin은 자동 복사되지 않는다.
설정이 없으면 문의/사진 기능은 오류 안내로 남으며, 정원 저장에는 함수 배포가 필요 없다.
현재 함수 제한은 인스턴스별이므로 공개 규모 확대 전 익명 계정 재생성에 따른 비용 제한도 점검한다.

## 확인

```powershell
npm run typecheck
npm run lint
npm test
npm run build
# 로컬 Supabase가 실행 중일 때만, 운영 연결 없이 실행
node tools/db-portal-check.mjs
```

기존 SQL 테스트는 Google 기본 계약을 검사한다. portal 테스트는 별도 override를 트랜잭션 안에서 적용 후 롤백한다.
익명 저장/중복 요청/revision/다른 UID 읽기·쓰기 차단/일반 anon 접근 차단/카페/통계 권한을 검사한다.
실제 배포에서는 두 브라우저 UID와 저장이 분리되는지, 새로고침 후 미션·가방·배치가 복원되는지 확인한다.
기존 Google 서비스 주소와 저장도 그대로인지 확인한다.

iframe으로 제공한다면 해당 게임모음 사이트 안에서도 따로 검증한다.
서드파티 저장소 제한·iframe sandbox·카메라 권한 정책에 따라 새 탭 실행과 동작이 다를 수 있다.
플랫폼 사용자 식별 SDK나 기기 간 복구는 이번 버전에 포함하지 않는다.

## 이번 검증 결과

- Node.js 22: 타입 검사·린트·Vitest 304개·프로덕션 빌드 통과. 기존 번들 크기 경고는 남아 있다.
- 실제 로컬 Supabase PostgreSQL: 기존 SQL 검사 6개와 portal 권한 검사 통과, 생성 타입 일치 확인.
- Chrome에서 Supabase 요청을 모킹해 자동 가입·세션 재사용·로그인/로그아웃 버튼 제거·저장 안내·저장 후 새로고침 복원·새 UID 격리를 확인했다.
- 실제 새 Supabase 프로젝트 생성·SQL 적용·Vercel 배포·게임모음 사이트 iframe 검증은 아직 수행하지 않았다.
