const $ = id => document.getElementById(id)
const colors = ['#ff976f','#8fe6c5','#8dbaff']
const stops = yard.points.map(([x,y], i) => {
  const b = document.createElement('button')
  b.className = 'stop'
  b.style.left = x/7 + '%'
  b.style.top = y/3.6 + '%'
  b.onclick = () => choose(i)
  $('board').append(b)
  return b
})
const tracks = yard.rails.map(([a,b]) => 'M'+yard.points[a]+' L'+yard.points[b]).join(' ')
document.querySelector('svg').innerHTML = [[26,'#435a71','5 9'],[16,'#8da3b6','none'],[9,'#172b40','none']]
  .map(([width,color,dash]) => '<path d="'+tracks+'" stroke="'+color+'" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>').join('')

let game, selected = -1, timer
function choose(i) {
  if (timer || !game.row.left) return
  const train = game.state.indexOf(String(i))
  if (train >= 0) selected = train === selected ? -1 : train
  else if (game.dispatch(selected, i)) selected = -1
  draw()
}
function draw(target = -1) {
  const par = yard.states[game.start].left
  $('score').textContent = 'MOVES '+game.events.length+'  /  PAR '+par
  $('status').textContent = timer ? 'REPLAY' : !game.row.left ?
    (game.events.length === par ? 'PERFECT SHIFT' : 'ALL PARKED') :
    selected < 0 ? 'SELECT A TRAIN' : 'MOVE '+'ABC'[selected]
  stops.forEach((b,i) => {
    const t = game.state.indexOf(String(i))
    const goal = yard.goal.indexOf(String(i))
    const open = game.row.moves.some(m => m.train === selected && m.to === i)
    b.style.setProperty('--ink', colors[goal] || '#7891a6')
    b.style.setProperty('--color', colors[t] || 'transparent')
    b.textContent = t >= 0 ? 'ABC'[t] + (goal === t ? '✓' : '') : i === target ? '★' : 'ABC'[goal] || (open ? '+' : '·')
    b.className = 'stop'+(t >= 0 ? ' loaded' : '')+(t >= 0 && t === selected ? ' selected' : '')+(open ? ' open' : '')
    b.setAttribute('aria-label','Stop '+i+(t>=0 ? ', train '+'ABC'[t] : ', empty')+(goal>=0 ? ', bay '+'ABC'[goal] : ''))
  })
  $('undo').disabled = $('replay').disabled = !!timer || !game.events.length
  $('hint').disabled = !!timer || !game.row.left
}
function start() {
  clearInterval(timer)
  timer = null
  game = new Session(yard, $('level').selectedIndex)
  selected = -1
  draw()
}
$('level').onchange = $('reset').onclick = start
$('undo').onclick = () => { game.undo(); selected = -1; draw() }
$('hint').onclick = () => { selected = game.hint.train; draw(game.hint.to) }
$('replay').onclick = () => {
  const log = game.events.slice()
  start()
  let cursor = 0
  timer = setInterval(() => {
    const m = log[cursor++]
    game.dispatch(m.train,m.to)
    if (cursor === log.length) { clearInterval(timer); timer = null }
    draw()
  }, 550)
  draw()
}
start()
