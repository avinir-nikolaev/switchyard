namespace Switchyard;

// Each digit identifies the station occupied by one train (A, B, C).
public readonly record struct Move(int Train, int From, int To);

public sealed class Yard((int A, int B)[] track)
{
    public IEnumerable<Move> Departures(string state)
    {
        foreach (var (a, b) in track)
        {
            var left = state.IndexOf((char)('0' + a));
            var right = state.IndexOf((char)('0' + b));
            if (left >= 0 && right < 0) yield return new(left, a, b);
            if (right >= 0 && left < 0) yield return new(right, b, a);
        }
    }

    public string Apply(string state, Move move)
    {
        if (!Departures(state).Contains(move))
            throw new InvalidOperationException("Stale or illegal departure");
        var next = state.ToCharArray();
        next[move.Train] = (char)('0' + move.To);
        return new string(next);
    }

    // Every edge is reversible. One search from the goal gives exact hints
    // for the entire connected component, including detours during play.
    public Dictionary<string, int> Distances(string goal)
    {
        var distance = new Dictionary<string, int> { [goal] = 0 };
        var queue = new Queue<string>();
        queue.Enqueue(goal);
        while (queue.TryDequeue(out var state))
            foreach (var move in Departures(state))
            {
                var next = Apply(state, move);
                if (distance.TryAdd(next, distance[state] + 1)) queue.Enqueue(next);
            }
        return distance;
    }
}
