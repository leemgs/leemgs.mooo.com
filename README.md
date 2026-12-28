<p align="center">
  <img src="assets/repo-logo.svg" alt="leemgs.mooo.com logo" width="100%">
</p>

# leemgs.mooo.com

leemgs.mooo.com 사이트 콘텐츠 저장소 — 개인 서버·프로젝트 랜딩 페이지

## 개요

`leemgs.mooo.com` 사이트의 콘텐츠를 보관하는 저장소입니다. 개인 서버와 프로젝트 랜딩 페이지를 위한 HTML/PHP 페이지가 들어 있습니다.
빌드 과정 없이 웹 서버(Apache 등)의 문서 루트에 그대로 두고 서비스하는 구조입니다.

- **주요 언어**: HTML
- **주제**: `personal-website`, `static-site`, `website`
- **사이트**: <https://leemgs.mooo.com>

## 파일 구성

| 파일 | 내용 |
| --- | --- |
| `index1.html` | 랜딩 페이지 — 아바타(→ `index2.html`), 연락처, About Me·Github Projects 버튼, `dns.google`로 조회한 서버 공인 IP 표시 |
| `index2.html` | Dev Console — `menu.html`과 `body.html`을 `fetch`로 불러와 각각 `#menu`, `#content-body`에 넣는 레이아웃 |
| `menu.html` | `index2.html`에 삽입되는 상단 메뉴 (Me / Monitoring / Work Area / Stopped items 드롭다운, 선택 시 새 탭으로 열림) |
| `index.php` | PHP 동작 확인용 페이지 (`phpinfo()` 출력) |
| `favicon.ico` | 사이트 아이콘 |
| `index.html.20120501`, `index.html.20160201`, `index.html.20200407` | 예전 `index.html` 보관본 |
| `index2.html.20170105`, `index2.html.20200405` | 예전 프레임셋(`menu.html` + `body.html`) 버전 보관본 |

메뉴 항목의 상당수는 같은 서버의 다른 경로(`/open/…`, `/close/…`, `/munin/` 등)나 다른 포트의
서비스를 가리키며, 이 저장소에는 포함되어 있지 않습니다.

## 저장소에 없는 파일

페이지가 참조하지만 저장소에는 들어 있지 않아, 서버에 따로 두어야 하는 파일입니다.

- `body.html` — `index2.html`이 본문 영역에 불러오는 페이지
- `icon-archive/penguin.png` — `index1.html`(및 예전 `index.html` 보관본)의 아바타 이미지

## 배포 / 미리보기

웹 서버 문서 루트에 파일을 복사합니다. 로컬에서 확인하려면 저장소 폴더에서 정적 서버를 띄웁니다
(`index.php`는 PHP가 설치된 서버에서만 실행됩니다).

```bash
python3 -m http.server 8000   # http://localhost:8000/index1.html
php -S localhost:8000         # PHP 페이지까지 확인할 때
```

`index2.html`은 `fetch`로 다른 파일을 불러오므로 `file://`로 직접 열면 동작하지 않습니다.

## 점검

Dev Console의 메뉴·본문 요청이 실패하면 빈 화면 대신 오류 안내를 표시합니다.
랜딩 페이지는 DNS 응답에서 IPv4 A 레코드만 선택하며 빈 응답도 처리합니다.

```bash
node --test tests/pages.test.js  # 외부 네트워크 없이 응답을 모의 검증
php -l index.php
```

> ⚠️ `index.php`는 `phpinfo()`로 서버 설정을 그대로 보여 줍니다. 공개 서버에 둘 때는 접근을 제한하는 것이 좋습니다.
