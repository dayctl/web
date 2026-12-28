export function columns<T extends { span: [start: number, end: number] }>(
  items: T[],
): Map<T, [index: number, total: number]> {
  const layout = new Map<T, [number, number]>();
  let cluster: T[] = [];
  let ends: number[] = [];
  const flush = () => {
    cluster.forEach((item) => layout.set(item, [layout.get(item)![0], ends.length]));
    cluster = [];
    ends = [];
  };
  for (const item of [...items].sort((a, b) => a.span[0] - b.span[0])) {
    const [start, end] = item.span;
    if (ends.length && start >= Math.max(...ends)) flush();
    const free = ends.findIndex((busy) => busy <= start);
    const index = free < 0 ? ends.length : free;
    ends[index] = end;
    layout.set(item, [index, 1]);
    cluster.push(item);
  }
  flush();
  return layout;
}
