# Level 8 maze solvability check (walls only, feet box 18x18, 4px grid BFS)
from collections import deque
WALL = 26
W, H = 1200, 820
walls = [
    (0, 0, W, WALL), (0, H - WALL, W, WALL), (0, 0, WALL, H), (W - WALL, 0, WALL, H),
    (250, WALL, 26, 400), (250, 600, 26, 220 - WALL), (500, 250, 26, 820 - 250 - WALL),
    (750, WALL, 26, 400), (950, 350, 26, 820 - 350 - WALL),
    (276, 250, 120, 26), (380, 470, 120, 26), (376, WALL, 26, 110), (526, 560, 120, 26),
    (630, 300, 120, 26), (650, 560, 26, 150), (776, 500, 100, 26), (850, 170, 100, 26), (976, 180, 110, 26),
]
FW, FH = 18, 18
def free(x, y):
    if x < 0 or y < 0 or x + FW > W or y + FH > H:
        return False
    for (wx, wy, ww, wh) in walls:
        if x < wx + ww and x + FW > wx and y < wy + wh and y + FH > wy:
            return False
    return True
def bfs(start, goal_rect):
    S = 4
    sx, sy = start
    q = deque([(sx, sy)]); seen = {(sx, sy)}
    gx, gy, gw, gh = goal_rect
    while q:
        x, y = q.popleft()
        if x < gx + gw and x + FW > gx and y < gy + gh and y + FH > gy:
            return True
        for dx, dy in ((S, 0), (-S, 0), (0, S), (0, -S)):
            n = (x + dx, y + dy)
            if n not in seen and free(*n):
                seen.add(n); q.append(n)
    return False
# feet box of player at playerStart (110,650): x+4, y+60-18
start = (114, 692)
print("start free:", free(*start))
print("spawn->coin (1062,700):", bfs(start, (1062, 700, 20, 28)))
print("spawn->exit (1070,56,66,58):", bfs(start, (1064, 50, 78, 70)))
