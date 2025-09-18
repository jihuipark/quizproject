# 무작위 객관식 퀴즈

정적 웹 앱으로, 무작위 객관식 퀴즈/정답 확인/점수 집계를 제공합니다. GitHub Pages 배포 가능.

## 사용 방법
- `index.html` 열기 → 설정 후 [퀴즈 시작]
- 보기 선택 → [정답 확인] → [다음]
- 종료 후 결과/점수 확인

## 파일
- `index.html` / `styles.css` / `app.js`

## 문제 추가
`app.js`의 `ALL_QUESTIONS`에 항목 추가:
```js
{ id: 'id', question: '문제', options: ['A','B','C','D'], answerIndex: 0 }
```

## GitHub Pages 배포
```bash
git init
git add .
git commit -m "feat: quiz app"
git branch -M main
# GitHub에서 새 저장소 만든 후
git remote add origin https://github.com/<USER>/quizproject.git
git push -u origin main
```
- GitHub 저장소 Settings → Pages → Source: Deploy from a branch, Branch: main, Folder: /(root)
- 배포 URL: `https://<USER>.github.io/quizproject/`
