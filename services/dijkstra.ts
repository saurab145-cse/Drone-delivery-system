
import { Node, Edge } from '../types.ts';

export function calculateShortestPath(
  nodes: Node[],
  edges: Edge[],
  startNodeId: string,
  endNodeId: string
): { path: string[]; distance: number } | null {
  const distances: Record<string, number> = {};
  const previous: Record<string, string | null> = {};
  const queue: string[] = [];

  nodes.forEach(node => {
    distances[node.id] = Infinity;
    previous[node.id] = null;
    queue.push(node.id);
  });

  distances[startNodeId] = 0;

  while (queue.length > 0) {
    // Sort queue by distance
    queue.sort((a, b) => distances[a] - distances[b]);
    const u = queue.shift()!;

    if (u === endNodeId) break;
    if (distances[u] === Infinity) break;

    // Get neighbors of u
    const neighbors = edges.filter(e => e.source === u || e.target === u);
    
    for (const edge of neighbors) {
      const v = edge.source === u ? edge.target : edge.source;
      const alt = distances[u] + edge.distance;
      
      if (alt < distances[v]) {
        distances[v] = alt;
        previous[v] = u;
      }
    }
  }

  const path: string[] = [];
  let curr: string | null = endNodeId;
  while (curr) {
    path.unshift(curr);
    curr = previous[curr];
  }

  if (path[0] !== startNodeId) return null;

  return {
    path,
    distance: distances[endNodeId]
  };
}
