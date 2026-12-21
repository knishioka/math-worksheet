import type { WordCheckPattern } from '../../../config/level-checks';
import type { WordProblem } from '../../../types';
import { balancedVariants, randomInt } from '../../utils/math';
import { exercise, makeWordSheet, type Exercise } from './school-word';

export function generateAddSubStories(count: number): WordProblem[] {
  return makeWordSheet(balancedVariants(count, 4), (i) => {
    const a = randomInt(2, 9);
    const b = randomInt(1, a - 1);
    const flowers = `あかい はなが ${a}ほん、しろい はなが ${b}ほん。`;
    const candy = `あめが ${a}こ あります。`;
    switch (i) {
      case 0:
        return exercise(
          `${flowers}あわせて なんぼん？`,
          'addition',
          a + b,
          'ほん',
          `あわせると ${a}＋${b}＝${a + b}`
        );
      case 1:
        return exercise(
          `${flowers}あかい はなは なんぼん おおい？`,
          'subtraction',
          a - b,
          'ほん',
          `ちがいは ${a}−${b}＝${a - b}`
        );
      case 2:
        return exercise(
          `${candy}${b}こ もらうと、ぜんぶで なんこ？`,
          'addition',
          a + b,
          'こ',
          `ふえると ${a}＋${b}＝${a + b}`
        );
      default:
        return exercise(
          `${candy}${b}こ たべると、のこりは なんこ？`,
          'subtraction',
          a - b,
          'こ',
          `のこりは ${a}−${b}＝${a - b}`
        );
    }
  });
}

// 同じ場面でも、何が分かっているか、何を求めるかで式が変わる。
const checks: Record<WordCheckPattern, (i: number) => Exercise> = {
  'word-check-grade1-jap': (i) => {
    const a = randomInt(4, 9),
      b = randomInt(1, 9),
      c = randomInt(1, a - 1);
    const sum = a + b;
    const item = randomInt(0, 1) ? 'シール' : 'カード';
    const start = `${item}が ${a}まい。`;
    switch (i) {
      case 0:
        return exercise(
          `${start}${b}まい もらいました。いま なんまい？`,
          'addition',
          sum,
          'まい',
          `ふえた あと ${a}＋${b}＝${sum}`
        );
      case 1:
        return exercise(
          `${item}が ${sum}まい。${b}まい あげました。いま なんまい？`,
          'subtraction',
          a,
          'まい',
          `へった あと ${sum}−${b}＝${a}`
        );
      case 2:
        return exercise(
          `${item}を ${b}まい もらって、いま ${sum}まい。はじめは なんまい？`,
          'subtraction',
          a,
          'まい',
          `もらう まえ ${sum}−${b}＝${a}`
        );
      case 3:
        return exercise(
          `${item}を ${b}まい あげて、いま ${a}まい。はじめは なんまい？`,
          'addition',
          sum,
          'まい',
          `あげる まえ ${a}＋${b}＝${sum}`
        );
      case 4:
        return exercise(
          `${start}${b}まい もらい、${c}まい あげました。いま なんまい？`,
          'subtraction',
          sum - c,
          'まい',
          `もらって ${a}＋${b}＝${sum}`,
          `あげて ${sum}−${c}＝${sum - c}`
        );
      default:
        return exercise(
          `${start}${c}まい あげて、${b}まい もらいました。いま なんまい？`,
          'addition',
          sum - c,
          'まい',
          `あげて ${a}−${c}＝${a - c}`,
          `もらって ${a - c}＋${b}＝${sum - c}`
        );
    }
  },
  'word-check-grade2-jap': (i) => {
    const a = randomInt(3, 9),
      b = randomInt(2, 9),
      c = randomInt(1, 9);
    const total = a * b,
      red = randomInt(12, 68),
      blue = red + b;
    const groups = `${b}人に ${a}こずつ くばる`;
    switch (i) {
      case 0:
        return exercise(
          `赤玉は${red}こ。青玉は赤玉より${b}こ多いです。青玉は何こ？`,
          'addition',
          blue,
          'こ',
          `多い方は ${red}＋${b}＝${blue}`
        );
      case 1:
        return exercise(
          `青玉は${blue}こで、赤玉より${b}こ多いです。赤玉は何こ？`,
          'subtraction',
          red,
          'こ',
          `少ない方は ${blue}−${b}＝${red}`
        );
      case 2:
        return exercise(
          `${a}こ入りのふくろが${b}つ。全部で何こ？`,
          'multiplication',
          total,
          'こ',
          `同じ数ずつ ${a}×${b}＝${total}`
        );
      case 3:
        return exercise(
          `${a}こ入りと${b}こ入りのふくろが1つずつ。全部で何こ？`,
          'addition',
          a + b,
          'こ',
          `2ふくろの合計 ${a}＋${b}＝${a + b}`
        );
      case 4:
        return exercise(
          `あめを${groups}と${c}こあまりました。はじめは何こ？`,
          'addition',
          total + c,
          'こ',
          `くばった数 ${a}×${b}＝${total}`,
          `もとの数 ${total}＋${c}＝${total + c}`
        );
      default:
        return exercise(
          `あめが${total + c}こ。${groups}と 何こ のこる？`,
          'subtraction',
          c,
          'こ',
          `くばる数 ${a}×${b}＝${total}`,
          `のこり ${total + c}−${total}＝${c}`
        );
    }
  },
  'word-check-grade3-jap': (i) => {
    const each = randomInt(2, 9),
      people = randomInt(2, 9);
    const total = each * people,
      c = randomInt(1, each - 1);
    const give = `1人に${each}枚ずつ配ります。`;
    const share = `${people}人で同じ数ずつ分けます。1人何枚？`;
    switch (i) {
      case 0:
        return exercise(
          `紙を${give}${people}人分は何枚？`,
          'multiplication',
          total,
          '枚',
          `全部で ${each}×${people}＝${total}`
        );
      case 1:
        return exercise(
          `紙${total}枚を${share}`,
          'division',
          each,
          '枚',
          `1人分は ${total}÷${people}＝${each}`
        );
      case 2:
        return exercise(
          `紙${total}枚を${give}何人に配れますか。`,
          'division',
          people,
          '人',
          `人数は ${total}÷${each}＝${people}`
        );
      case 3:
        return exercise(
          `${people}人に紙を${each}枚ずつ配るには、あと${c}枚必要です。今は何枚？`,
          'subtraction',
          total - c,
          '枚',
          `必要な数 ${each}×${people}＝${total}`,
          `今の数 ${total}−${c}＝${total - c}`
        );
      case 4:
        return exercise(
          `紙${total - c}枚に${c}枚足して、${share}`,
          'division',
          each,
          '枚',
          `合計 ${total - c}＋${c}＝${total}`,
          `1人分 ${total}÷${people}＝${each}`
        );
      default:
        return exercise(
          `紙${total + c}枚から${c}枚使い、残りを${share}`,
          'division',
          each,
          '枚',
          `残り ${total + c}−${c}＝${total}`,
          `1人分 ${total}÷${people}＝${each}`
        );
    }
  },
  'word-check-grade4-jap': (i) => {
    const a = randomInt(3, 18),
      b = randomInt(2, 9),
      product = a * b;
    const times = `青いひもは赤いひもの${b}倍の長さ。`;
    const shape = `たて${b}cmの長方形で、`;
    switch (i) {
      case 0:
        return exercise(
          `${times}赤が${a}cmなら青は何cm？`,
          'multiplication',
          product,
          'cm',
          `比べる量 ${a}×${b}＝${product}`
        );
      case 1:
        return exercise(
          `${times}青が${product}cmなら赤は何cm？`,
          'division',
          a,
          'cm',
          `もとの量 ${product}÷${b}＝${a}`
        );
      case 2:
        return exercise(
          `${times}赤が${a}cmなら青は赤より何cm長い？`,
          'subtraction',
          product - a,
          'cm',
          `青は${a}×${b}＝${product}`,
          `差は${product}−${a}＝${product - a}`
        );
      case 3:
        return exercise(
          `${times}青が${product}cmなら赤と青で計何cm？`,
          'addition',
          product + a,
          'cm',
          `赤は${product}÷${b}＝${a}`,
          `合計は${a}＋${product}＝${product + a}`
        );
      case 4:
        return exercise(
          `${shape}横は${a}cmです。面積は何cm²？`,
          'multiplication',
          product,
          'cm²',
          `面積は${b}×${a}＝${product}`
        );
      default:
        return exercise(
          `${shape}面積は${product}cm²です。横は何cm？`,
          'division',
          a,
          'cm',
          `横は${product}÷${b}＝${a}`
        );
    }
  },
  'word-check-grade5-jap': (i) => {
    const whole = randomInt(2, 9) * 10,
      percent = randomInt(1, 9) * 10;
    const part = (whole * percent) / 100;
    const speed = randomInt(4, 9) * 10,
      hours = randomInt(2, 6),
      distance = speed * hours;
    const mean = randomInt(10, 35),
      first = randomInt(3, mean - 1),
      last = mean * 2 - first;
    switch (i) {
      case 0:
        return exercise(
          `本${whole}冊の${percent}％は絵本です。絵本は何冊？`,
          'multiplication',
          part,
          '冊',
          `一部は${whole}×${percent / 100}＝${part}`
        );
      case 1:
        return exercise(
          `絵本${part}冊が本全体の${percent}％です。本は全部で何冊？`,
          'division',
          whole,
          '冊',
          `全体は${part}÷${percent / 100}＝${whole}`
        );
      case 2:
        return exercise(
          `時速${speed}kmで${hours}時間走り、あと${first}kmで到着します。全行程は何km？`,
          'addition',
          distance + first,
          'km',
          `走った道のり ${speed}×${hours}＝${distance}`,
          `全体 ${distance}＋${first}＝${distance + first}`
        );
      case 3:
        return exercise(
          `時速${speed}kmで${distance}km走り、途中で1時間休みました。休みを入れて何時間？`,
          'addition',
          hours + 1,
          '時間',
          `走行時間 ${distance}÷${speed}＝${hours}`,
          `合計 ${hours}＋1＝${hours + 1}`
        );
      case 4:
        return exercise(
          `昨日${first}ページ、今日${last}ページ読みました。1日平均は何ページ？`,
          'division',
          mean,
          'ページ',
          `合計 ${first}＋${last}＝${2 * mean}`,
          `平均 ${2 * mean}÷2＝${mean}`
        );
      default:
        return exercise(
          `2日間で1日平均${mean}ページ読みました。昨日は${first}ページ。今日は何ページ？`,
          'subtraction',
          last,
          'ページ',
          `合計 ${mean}×2＝${2 * mean}`,
          `今日 ${2 * mean}−${first}＝${last}`
        );
    }
  },
  'word-check-grade6-jap': (i) => {
    const a = randomInt(2, 8),
      b = a + randomInt(1, 4),
      unit = randomInt(2, 9);
    const k = randomInt(2, 4);
    const total = (a + b) * unit,
      area = k * a * b;
    const ratio = `赤と白の個数の比は${a}：${b}。`;
    const shape = `たて${a}cm、横${k * b}cmの長方形。たてを${k * a}cmにし、`;
    const circle = `直径${2 * a}cmの円の`;
    const radius = `半径 ${2 * a}÷2＝${a}`;
    switch (i) {
      case 0:
        return exercise(
          `${ratio}赤が${a * unit}個なら白は何個？`,
          'multiplication',
          b * unit,
          '個',
          `1つ分 ${a * unit}÷${a}＝${unit}`,
          `白 ${unit}×${b}＝${b * unit}`
        );
      case 1:
        return exercise(
          `${ratio}合計${total}個なら赤は何個？`,
          'multiplication',
          a * unit,
          '個',
          `1つ分 ${total}÷（${a}＋${b}）＝${unit}`,
          `赤 ${unit}×${a}＝${a * unit}`
        );
      case 2:
        return exercise(
          `${shape}横を変えないと面積は何cm²？`,
          'multiplication',
          k * area,
          'cm²',
          `横は一定 ${k * a}×${k * b}＝${k * area}`
        );
      case 3:
        return exercise(
          `${shape}面積を変えないと横は何cm？`,
          'division',
          b,
          'cm',
          `面積は一定 ${a}×${k * b}＝${area}`,
          `横 ${area}÷${k * a}＝${b}`
        );
      case 4:
        return exercise(
          `${circle}面積は何cm²？ 円周率は3.14。`,
          'multiplication',
          (a * a * 314) / 100,
          'cm²',
          radius,
          `面積 ${a}×${a}×3.14＝${(a * a * 314) / 100}`
        );
      default:
        return exercise(
          `${circle}円周は何cm？ 円周率は3.14。`,
          'multiplication',
          (a * 628) / 100,
          'cm',
          `円周 ${2 * a}×3.14＝${(a * 628) / 100}`
        );
    }
  },
};

export function generateWordCheck(
  pattern: WordCheckPattern,
  count: number
): WordProblem[] {
  // 短い用紙でも3問で3場面、6問で各場面の両方の問いを扱う。
  const scenes = balancedVariants(count, 3);
  const directions = [0, 1, 2].map((scene) =>
    balancedVariants(scenes.filter((i) => i === scene).length, 2)
  );
  return makeWordSheet(
    scenes.map((scene) => scene * 2 + directions[scene].pop()!),
    checks[pattern]
  );
}
