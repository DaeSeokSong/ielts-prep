# Vercel 프로덕션 배포 가이드

## 📋 목차
1. 사전 준비
2. Vercel 프로젝트 생성
3. 환경 변수 설정
4. 데이터베이스 마이그레이션
5. Supabase Edge Functions 배포
6. GitHub Actions 설정
7. 배포 검증
8. (선택) 커스텀 도메인 연결
9. 문제 해결

---

## 1. 사전 준비
- Vercel 계정 (무료)
- GitHub 저장소
- Supabase 프로젝트
- 완료된 로컬 개발 환경
- Supabase CLI 설치 및 로그인 정보

참고: Edge Function 및 GitHub Actions가 이미 생성되어 있습니다. 환경 변수는 로컬 예제(.env.local.example)와 Supabase Edge Function 코드에서 확인할 수 있습니다.

---

## 2. Vercel 프로젝트 생성
1. https://vercel.com 접속
2. "Import Project" 클릭
3. GitHub 저장소 연결
4. Framework Preset: Next.js 자동 감지
5. Root Directory: 프로젝트 루트
6. Build Command: `npm run build` (기본값)
7. Output Directory: `.next` (기본값)

---
## 3. 환경 변수 설정
Vercel Dashboard → Settings → Environment Variables

### 필수 환경 변수
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
RAID_SCHEDULER_SECRET=your_raid_scheduler_secret
```

### 구현 환경에서 사용되는 추가 변수
```env
SUPABASE_URL=your_supabase_url
```

### 선택 환경 변수 (OAuth, 필요시)
```env
# 예시 (필요시 활성화)
NEXT_PUBLIC_GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
NEXT_PUBLIC_GITHUB_CLIENT_ID=...
GITHUB_CLIENT_SECRET=...
```

⚠️ **중요**: 
- Service Role Key는 Production 환경에만 추가하는 것이 일반적이지만, Supabase Edge Function 연결에 필요한 경우 Production 계정에서 관리합니다.
- Anon Key는 모든 환경(Production, Preview, Development)에 추가하는 것이 일반적입니다.

---
## 4. 데이터베이스 마이그레이션
Supabase SQL Editor에서 순서대로 실행:

1. `supabase/schema.sql`
2. `supabase/rls-policies.sql`
3. `supabase/auth-trigger.sql`
4. `supabase/migrations/002_gamification_expansion.sql`
5. `supabase/migrations/003_raid_scheduler.sql` (pg_cron 주석 처리됨)
6. `supabase/migrations/004_notifications.sql`
7. `supabase/migrations/005_mentoring.sql`
8. `supabase/migrations/006_teams.sql`
9. `supabase/migrations/007_guild_raids.sql`
10. `supabase/migrations/008_view_refresh.sql`

검증:
```sql
SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';
```
예상: 37-41개 테이블

---
## 5. Supabase Edge Functions 배포

### 5-1. Supabase CLI 설치
```bash
npm install -g supabase
```

### 5-2. Supabase 로그인
```bash
supabase login
```

### 5-3. 프로젝트 연결
```bash
cd /path/to/hopssi
supabase link --project-ref YOUR_PROJECT_REF
```
PROJECT_REF: Supabase Dashboard → Settings → API → Project URL에서 확인

### 5-4. Edge Function 배포
```bash
supabase functions deploy raid-scheduler
```

### 5-5. 환경 변수 설정
```bash
supabase secrets set RAID_SCHEDULER_SECRET=your-secret-here
```

⚠️ **보안**: RAID_SCHEDULER_SECRET은 강력한 랜덤 문자열 사용

---
## 6. GitHub Actions 설정

### 6-1. GitHub Secrets 추가
GitHub 저장소 → Settings → Secrets and variables → Actions

추가할 Secrets:
- `SUPABASE_FUNCTION_URL`: `https://YOUR_PROJECT_REF.supabase.co/functions/v1`
- `RAID_SCHEDULER_SECRET`: 위에서 설정한 것과 동일
- (필요시) `RAISE_NOT_USED` 등 추가

### 6-2. 워크플로우 파일 확인
`.github/workflows/raid-scheduler.yml` 파일이 이미 생성되어 있습니다.

이 워크플로우는:
- 매분마다 레이드 상태 업데이트 (start/end)
- 매일 자정(KST) 레이드 생성 (15:00 UTC)

워크플로우 내용 요약:
- Start/End/Create 엔드포인트에 대한 POST 요청을 SECRET으로 인증
- SUPABASE_FUNCTION_URL과 RAID_SCHEDULER_SECRET를 이용

---
## 7. 배포 검증

### 7-1. Vercel 배포 확인
1. Vercel Dashboard → Deployments
2. 최신 배포 상태: "Ready"
3. 배포 URL 클릭하여 사이트 확인

### 7-2. 기능 테스트
- [ ] 메인 페이지 로딩
- [ ] 로그인 페이지 접근
- [ ] OAuth 버튼 표시
- [ ] 데이터베이스 연결 (Supabase)
- [ ] 인증 플로우 (회원가입/로그인)

### 7-3. Edge Function 테스트
```bash
curl -X POST "https://YOUR_PROJECT_REF.supabase.co/functions/v1/raid-scheduler/start" \
  -H "Authorization: Bearer YOUR_SECRET"
```
예상: `{"success":true}`

### 7-4. GitHub Actions 확인
GitHub 저장소 → Actions → 워크플로우 실행 로그 확인

---
## 8. (선택) 커스텀 도메인 연결
Vercel Dashboard → Settings → Domains
1. "Add" 클릭
2. 도메인 입력 (예: hopssi.com)
3. DNS 레코드 추가 (Vercel이 안내)
4. 검증 완료 후 자동 HTTPS

---
## 9. 문제 해결

### 문제: "Invalid environment variables"
**원인**: 필수 환경 변수 누락
**해결**: Vercel Dashboard에서 모든 환경 변수 확인

### 문제: Edge Function 401 Unauthorized
**원인**: RAID_SCHEDULER_SECRET 불일치
**해결**: GitHub Secrets와 Supabase Secrets 동일한지 확인

### 문제: 데이터베이스 연결 실패
**원인**: RLS 정책 또는 Service Role Key 오류
**해결**: Supabase Dashboard → Authentication → Policies 확인

### 문제: "Email rate limit exceeded"
**원인**: 이메일 확인 활성화됨
**해결**: Supabase Dashboard → Authentication → Providers → Email → "Confirm email" OFF

## 📚 추가 문서
- 데이터베이스 설정: `docs/DATABASE_SETUP.md`
- OAuth 설정: `docs/OAUTH_SETUP.md`
- 빠른 시작: `docs/QUICK_START.md`
