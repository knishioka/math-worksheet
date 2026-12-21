/**
 * Generate a random integer between min and max (inclusive)
 */
export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function shuffle<T>(values: T[]): T[] {
  for (let i = values.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

/** 均等に用意した題型を混ぜる。全問が交互になる並びと、同種の4連続を避ける。 */
export function mixBy<T>(items: T[], kind: (item: T) => unknown): T[] {
  if (items.length < 4) return shuffle(items);
  for (let attempt = 0; attempt < 24; attempt++) {
    const keys = shuffle(items).map(kind);
    const repeats = keys.every((key, i) => i < 2 || key === keys[i - 2]);
    const streak = keys.some(
      (key, i) =>
        i >= 3 &&
        key === keys[i - 1] &&
        key === keys[i - 2] &&
        key === keys[i - 3]
    );
    if (!repeats && !streak) return items;
  }

  // 乱数が偏っても終了する。各組から順に取り、先頭2問を入れ替える。
  const groups = new Map<unknown, T[]>();
  for (const item of items) {
    const key = kind(item);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }
  const result: T[] = [];
  while (result.length < items.length) {
    for (const group of groups.values())
      if (group.length) result.push(group.pop()!);
  }
  [result[0], result[1]] = [result[1], result[0]];
  return result;
}

/** 題型ごとの件数差を1以内に保ち、並びと端数を受け取る題型を変える。 */
export function balancedVariants(count: number, kinds: number): number[] {
  const order = shuffle(Array.from({ length: kinds }, (_, i) => i));
  return mixBy(
    Array.from({ length: count }, (_, i) => order[i % kinds]),
    (i) => i
  );
}

/**
 * Check if addition will result in carry over
 */
export function hasCarryOver(a: number, b: number): boolean {
  const aStr = a.toString();
  const bStr = b.toString();
  const maxLen = Math.max(aStr.length, bStr.length);

  let carry = 0;
  for (let i = 0; i < maxLen; i++) {
    const digit1 = parseInt(aStr[aStr.length - 1 - i] || '0');
    const digit2 = parseInt(bStr[bStr.length - 1 - i] || '0');
    const sum = digit1 + digit2 + carry;
    if (sum >= 10) {
      return true;
    }
    carry = Math.floor(sum / 10);
  }

  return false;
}

/**
 * Check if subtraction will result in borrow
 */
export function hasBorrow(a: number, b: number): boolean {
  if (a < b) return false; // Invalid subtraction

  const aStr = a.toString();
  const bStr = b.toString();

  for (let i = 0; i < bStr.length; i++) {
    const digit1 = parseInt(aStr[aStr.length - 1 - i]);
    const digit2 = parseInt(bStr[bStr.length - 1 - i]);
    if (digit1 < digit2) {
      return true;
    }
  }

  return false;
}

/**
 * Generate a unique ID for problems
 */
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
