# 아기 예수님께 선물 배달 — 크리스마스 파티 게임 v4.0

TV(PC)에 게임 화면을 띄우고, 휴대폰으로 QR을 찍어 게임패드로 쓰는 5인 파티 게임입니다.

## GitHub에 올리기 (처음 한 번)
1. github.com 에서 새 저장소(New repository)를 만듭니다. 이름 예: `xmas-game`, **Public** 선택.
2. 저장소 화면에서 **Add file → Upload files**를 누르고, 이 폴더 안의 파일과 폴더를 모두 끌어다 놓은 뒤 **Commit changes**.
3. 저장소의 **Settings → Pages**에서 Source를 **Deploy from a branch**, Branch를 **main / (root)**로 정하고 Save.
4. 1~2분 뒤 `https://내아이디.github.io/xmas-game/` 주소가 생깁니다. 이 주소를 PC 크롬에서 엽니다.

## 하는 법
- PC 크롬에서 게임 주소를 열고 TV로 화면을 보냅니다. **F** = 전체화면.
- TV의 QR을 폰으로 찍고 캐릭터를 고릅니다. 아이폰은 "흔들기 센서 켜기"를 꼭 눌러요.
- PC와 폰 모두 인터넷에 연결돼 있어야 합니다.
- 폰이 부족하면 로비에서 **K**(WASD), **L**(방향키)로 키보드 참가자를 넣을 수 있어요.

## 키
- P / Esc: 일시정지 · M: 지도로 · ⚙: 설정(난이도·퀴즈 시간·노래 속도·점수 고치기)

## 내용 고치기
- `js/common.js`: 캐릭터 순서·색, 성경 문제, 갈래길 그림, 노래, 율동 동작, 기본 설정
- 그림 교체: `assets/chars/son.png · oh.png · mandu.png · dain.png · bbang.png` (손님·오·왕만두·다인·빵떡), 스프라이트 시트는 `assets/sprites/character0N/` 에 같은 파일 이름으로 넣고 `common.js`의 `sprites` 경로를 적으면 적용
- 원본 스프라이트(WEBP)와 지시서: `sprites_original/`

## 춤 포즈 그림 (선택)
캐릭터별 춤 포즈 시트(3열 2행: 위·아래·왼쪽 / 오른쪽·흔들기·하트)를 `dance.png`로 캐릭터 스프라이트 폴더에 넣으면 공연 게임에서 사용합니다.

## v4.0 그림 파일 (새로 추가)
- assets/bg/ : 배경 8장 (title, intro, map, ski, desert, herod, maze, stage)
- assets/sprites/char01~05/ : 캐릭터 5명 × 6시트 (common, run, ski, herod, verse, perform) — 초록 배경 제거한 투명 PNG
  - char01 손님, char02 오, char03 빵떡, char04 다인, char05 왕만두
- assets/props/ : 소품 3장 (props_01 스키, props_02 동물·병사, props_03 갈래길 그림)
- assets/chars/c1~c5.png : 폰에 보이는 캐릭터 그림
