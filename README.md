# 피움에듀컴퍼니 홈페이지

꽃과 식물로 사람을 만나는 원예·플로리스트 전문 출강 기관 **피움에듀컴퍼니**의 공식 소개 홈페이지입니다.

- 홈페이지: https://kks1213-png.github.io/
- 모바일 앱형 4개 화면: **홈 · 프로그램 · 소식 · 갤러리·오시는 길**
- 서버나 데이터베이스 없이 동작하는 정적 사이트(HTML/CSS/JS), GitHub Pages로 게시

## 구성

```
index.html            홈 · 프로그램별 게시판 · 정보·소식 게시판 · 현장 갤러리 & 오시는 길
admin.html            브라우저에서 글을 올리는 도구 (검색 노출 차단, robots.txt)
data/posts.json       소식 게시판 글 목록 — 글을 추가하면 카드가 생깁니다
assets/css/style.css  디자인 (아이보리 · 세이지그린 · 딥포레스트 · 소프트코랄)
assets/js/main.js     화면 전환 · 카테고리 필터 · 게시판 · 갤러리 · 문자 문의
assets/img/           현장·프로필 사진 (모두 저장소 안의 파일, 외부 이미지 링크 없음)
docs/글쓰기-안내.md     글·사진 올리는 방법
robots.txt, sitemap.xml
```

## 글 올리기

1. 코코에게 글과 사진을 보내면 `data/posts.json`에 반영해 올립니다.
2. `admin.html`에서 직접 쓰고 사진까지 올릴 수 있습니다. (GitHub 토큰 1회 설정)
3. GitHub에서 `data/posts.json`을 직접 편집해도 됩니다.

자세한 형식은 `docs/글쓰기-안내.md`를 보세요.

## 사진 원칙

- 홈페이지에 나오는 참여자(학생·수강생·일반인) 얼굴은 모두 모자이크 처리했습니다. 대표 강사 본인만 원본으로 둡니다.
- 새 사진을 올릴 때도 같은 원칙을 지킵니다.

## 문의

- 전화 063-285-9279 · 010-2648-9279
- 이메일 ks1213@naver.com
- 블로그 https://blog.naver.com/ks1213 · 티스토리 https://ksflower2.tistory.com · 인스타그램 https://www.instagram.com/piumkks
- 주소 전북특별자치도 전주시 덕진구 온고을로 355

© 2026 피움에듀컴퍼니. All rights reserved.
