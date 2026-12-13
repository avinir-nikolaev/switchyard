using System.Text.Json;
using Switchyard;

var points = new[] { new[]{70,180}, [210,180], [350,180], [490,180], [630,180], [210,60], [490,300] };
(int A, int B)[] rails = [(0,1),(1,2),(2,3),(3,4),(1,5),(3,6)];
var yard = new Yard(rails);
const string goal = "054";
var distances = yard.Distances(goal);
var states = distances.ToDictionary(pair => pair.Key, pair => new {
    left = pair.Value,
    moves = yard.Departures(pair.Key).Select(m => new {
        train = m.Train, to = m.To, next = yard.Apply(pair.Key, m)
    }).ToArray()
});

if (states.Count != 7 * 6 * 5) throw new Exception("Unreachable arrangement");
foreach (var (state, row) in states)
{
    if (state != goal && !row.moves.Any(m => distances[m.next] == row.left - 1))
        throw new Exception("No descending path");
    foreach (var m in row.moves)
    {
        if (m.next.Distinct().Count() != 3 ||
            !states[m.next].moves.Any(reverse => reverse.next == state) ||
            Math.Abs(distances[m.next] - row.left) > 1)
            throw new Exception("Invalid transition");
    }
}
try {
    yard.Apply(goal, new Move(0, 0, 5));
    throw new Exception("Occupied destination accepted");
} catch (InvalidOperationException) { }

var starts = new[] { "152", "450", distances.MaxBy(p => p.Value).Key };
foreach (var s in starts) Console.WriteLine($"{s} -> {goal} in {distances[s]} moves");
Console.WriteLine($"{states.Count} states, {states.Values.Sum(r => r.moves.Length)} directed transitions");
var model = new { points, rails = rails.Select(t => new[]{t.A,t.B}), goal, starts, states };
File.WriteAllText("docs/yard.js", "const yard = " + JsonSerializer.Serialize(model) + ";\n");
