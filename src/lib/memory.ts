export function splitAddress(address: number, kib: number, size: number, ways: number) {
  const sets = (kib * 1024) / size / ways;
  const offset = Math.log2(size),
    index = Math.log2(sets);
  const bits = address.toString(2).padStart(32, '0');
  const lengths = [32 - index - offset, index, offset];
  let cursor = 0;
  return lengths.map((length) => {
    const text = bits.slice(cursor, cursor + length);
    cursor += length;
    return { length, text, value: parseInt(text, 2) };
  });
}

export function simulate(pages: number[], capacity: number, lru: boolean) {
  // 按调入或最近访问的先后顺序排列，队首总是下一次的淘汰候选。
  const queue: number[] = [];
  let misses = 0;
  return pages.map((page) => {
    const at = queue.indexOf(page);
    let evicted: number | undefined;
    if (at === -1) {
      misses++;
      if (queue.length === capacity) evicted = queue.shift();
      queue.push(page);
    } else if (lru) {
      queue.splice(at, 1);
      queue.push(page);
    }
    return { page, misses, hit: at >= 0, evicted, order: [...queue] };
  });
}
