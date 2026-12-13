const fs = require('node:fs')
const assert = require('node:assert/strict')
const {yard, Session} = Function(['yard','session'].map(name =>
  fs.readFileSync('docs/'+name+'.js','utf8')).join('\n')+'\nreturn {yard, Session}')()
for (const [i, start] of yard.starts.entries()) {
  const game = new Session(yard,i)
  assert.equal(game.dispatch(0, Number(start[1])), false)
  assert.equal(game.events.length,0)
  for (let n = yard.states[start].left; n > 0; n--) {
    const {train,to} = game.hint
    assert(game.dispatch(train,to))
    assert.equal(game.row.left,n-1)
  }
  assert.equal(game.state, yard.goal)
  const log = game.events.slice()
  assert(!game.dispatch(0,1))
  while (game.events.length) game.undo()
  assert.equal(game.state,start)
  for (const event of log) assert(game.dispatch(event.train,event.to))
  assert.equal(game.state,yard.goal)
  console.log('PASS',start,log.length)
}
