class Session {
  constructor(model, level) {
    this.model = model
    this.start = model.starts[level]
    this.events = []
  }
  get state() { return this.events.at(-1)?.next ?? this.start }
  get row() { return this.model.states[this.state] }
  get hint() {
    return this.row.moves.find(m => this.model.states[m.next].left < this.row.left)
  }
  dispatch(train, to) {
    if (!this.row.left) return false
    const event = this.row.moves.find(m => m.train === train && m.to === to)
    if (!event) return false
    this.events.push(event)
    return true
  }
  undo() { this.events.pop() }
  reset() { this.events.length = 0 }
}
