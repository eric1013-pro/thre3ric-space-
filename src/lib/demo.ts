// ?demo 예시 데이터 (연결 없이 화면 확인용)
import type { Member } from './core'

export const DEMO_ME: Member = { id: 'me', uid: 'me', nick: '트릭이', coins: 1240, owned: {}, stApps: ['w2'] }
const H = 3600000, D = 86400000
const game = (title: string, bg: string, fg: string) => `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;height:100%;background:${bg};color:${fg};font:600 18px system-ui;display:grid;place-items:center;touch-action:manipulation}b{font-size:64px}button{font:800 20px system-ui;padding:16px 28px;border:0;border-radius:18px;background:${fg};color:${bg}}</style></head><body><div style="text-align:center"><p>${title}</p><b id=n>0</b><p id=h></p><button onclick="n.textContent=++c;localStorage.setItem('c',c)">탭!</button></div><script>var c=+localStorage.getItem('c')||0;n.textContent=c;h.textContent='저장된 점수가 이어져요'</script></body></html>`

export function demoSeed() {
  const t = Date.now()
  const studios = [
    { id: 's1', name: 'THRE3RIC STUDIO', emoji: '⚡', col: ['#7DA0CA', '#052659'], bio: 'DKO를 만드는 개발 스튜디오. 크루가 매일 여는 앱과 게임을 만들어요.', members: ['me'], by: 'me', followers: { u1: t, u2: t, u3: t }, verified: true, createdAt: t - 60 * D,
      road: [
        { id: 'r1', t: '멀티 플레이 · 친구와 같이 달리기', d: '크루원 4명까지 같은 트랙에서 실시간으로 달려요.\n방 만들기와 초대 링크도 함께 나와요.', st: 'doing', due: ym(0), p: 64, w: 'w2', pub: true, fans: { u1: t, u2: t }, at: t - 9 * D },
        { id: 'r2', t: '랭킹 시즌 2', d: '2주마다 바뀌는 시즌과 보상 칭호', st: 'plan', due: ym(1), p: 12, w: 'w1', pub: true, fans: { u3: t }, at: t - 5 * D },
        { id: 'r3', t: '모바일 조작 개선', d: '터치 감도와 진동 피드백을 다듬어요', st: 'test', due: ym(0), p: 86, w: 'w2', pub: true, fans: {}, at: t - 3 * D },
        { id: 'r4', t: '튜토리얼', d: '처음 여는 크루를 위한 30초 안내', st: 'done', due: ym(-1), p: 100, w: 'w1', pub: true, fans: { u1: t }, at: t - 20 * D, doneAt: t - 4 * D },
      ] },
    { id: 's2', name: 'NEON LAB', emoji: '🧪', col: ['#5483B3', '#021024'], bio: '실험적인 웹 장난감을 만드는 작은 연구소', members: ['u2'], by: 'u2', followers: { me: t }, createdAt: t - 30 * D,
      road: [{ id: 'r5', t: '픽셀 보드 실시간 같이 그리기', d: '', st: 'plan', due: ym(2), p: 5, w: 'w4', pub: true, fans: {}, at: t - D }] },
  ]
  const W = (id: string, studio: string, title: string, cat: string, e: string, c: [string, string], desc: string, o: any = {}) => ({ id, studio, title, cat, kind: 'code', cover: { e, c }, desc, tags: o.tags || [], likes: o.likes || {}, stars: o.stars || {}, plays: o.plays || 0, ver: o.ver || 1, notes: o.notes || [{ v: 1, t: '첫 공개', at: t - 10 * D }], createdAt: o.at || t - 10 * D, updatedAt: o.at || t - 2 * D, pick: !!o.pick, price: o.price || 0, by: studio === 's1' ? 'me' : 'u2', remix: true, size: 4200, shots: [] })
  const works = [
    W('w1', 's1', '에임 연습장', 'game', '🎯', ['#7DA0CA', '#052659'], '반응 속도와 트래킹을 연습해요.\n하루 3분이면 충분해요.', { tags: ['에임', '연습'], likes: { u1: t, u2: t, u3: t }, stars: { u1: 5, u2: 4, u3: 5 }, plays: 1820, pick: true, ver: 3, notes: [{ v: 3, t: '모바일 조작 감도 조절 추가', at: t - 2 * D }, { v: 2, t: '튜토리얼', at: t - 6 * D }, { v: 1, t: '첫 공개', at: t - 12 * D }], at: t - 12 * D }),
    W('w2', 's1', 'DKO 카트', 'game', '🏎️', ['#C1E8FF', '#5483B3'], 'DKO 월드 분위기의 카트 레이싱.\n드리프트로 부스터를 모아요.', { tags: ['레이싱'], likes: { u1: t, me: t }, stars: { u1: 5, u3: 4 }, plays: 960, ver: 2, notes: [{ v: 2, t: '새 트랙 "부산"', at: t - D }, { v: 1, t: '첫 공개', at: t - 8 * D }], at: t - 8 * D, price: 300 }),
    W('w3', 's1', '내전 팀 짜기', 'tool', '🛠️', ['#5483B3', '#052659'], '실력과 포지션을 보고 공평하게 팀을 나눠 줘요.', { tags: ['내전', '도구'], likes: { u2: t }, stars: { u2: 5 }, plays: 640 }),
    W('w4', 's2', '픽셀 아트 보드', 'art', '🎨', ['#7DA0CA', '#021024'], '같이 그리는 32×32 픽셀 보드', { tags: ['아트'], likes: { u3: t }, stars: { u3: 4 }, plays: 210, price: 120, at: t - 3 * H }),
    W('w5', 's2', '패치 노트 뷰어', 'web', '🌐', ['#C1E8FF', '#7DA0CA'], '오버워치 패치 노트를 한곳에 모아 봐요.', { tags: ['오버워치'], plays: 330 }),
    W('w6', 's2', '사운드 실험실', 'lab', '🎵', ['#052659', '#021024'], '탭하면 음이 쌓이는 작은 신시사이저', { tags: ['음악', '실험'], plays: 120, at: t - 5 * H }),
  ]
  const codes = works.map((w, i) => ({ id: w.id, code: game(w.title, ['#021024', '#052659', '#5483B3'][i % 3], '#C1E8FF'), n: 1, by: w.by }))
  const members = [{ ...DEMO_ME }, { id: 'u1', nick: '야건' }, { id: 'u2', nick: '보라색오리' }, { id: 'u3', nick: '질풍' }]
  const workcm = [
    { id: 'c1', w: 'w1', uid: 'u1', t: '트래킹 모드 진짜 좋아요. 매일 3판씩 해요', at: t - 5 * H },
    { id: 'c2', w: 'w1', uid: 'u3', t: '감도 저장되면 좋겠어요', at: t - 2 * D, fb: 'idea', st: 'open', ups: { u1: 1 } },
    { id: 'c3', w: 'w2', uid: 'u2', t: '부산 트랙 최고', at: t - 9 * H },
  ]
  return { studios, works, workcode: codes, members, workcm, accounts: [] }
}
function ym(k: number) { const d = new Date(); const x = new Date(d.getFullYear(), d.getMonth() + k, 1); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') }
