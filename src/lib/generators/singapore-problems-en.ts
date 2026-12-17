import type { Grade, Operation, SingaporeProblem } from '../../types';
import { generateId, randomInt } from '../utils/math';
import { assertValidSingaporeDiagram } from '../utils/singapore-diagram';
import { assertValidProblem } from './assertions';
import {
  differenceScenario,
  fractionGivenScenario,
  partWholeScenario,
  multipleTotalScenario,
  ratioDifferenceScenario,
  threePiecesScenario,
  transferScenario,
  twoStepFractionScenario,
  type UnitBarWords,
  complementNumbers,
  fractionSplitNumbers,
  largeSplitNumbers,
  placeValueBondScenario,
  sumPartBondScenario,
  tensOnesBondScenario,
  threePartBondScenario,
  twoPartBondScenario,
} from './singapore-scenarios';

const EN_WORDS: UnitBarWords = { used: 'used', given: 'given' };

function pickDifferentName(names: string[], firstName: string): string {
  if (names.length <= 1) {
    return firstName;
  }

  let secondName = firstName;
  while (secondName === firstName) {
    secondName = names[randomInt(0, names.length - 1)];
  }

  return secondName;
}

/**
 * Part-whole and comparison bar model problems with visual diagrams.
 */
export function generateSingaporeBarModel(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  const problems: SingaporeProblem[] = [];
  const names = ['Aiden', 'Maya', 'Noah', 'Emma', 'Liam', 'Zoe'];
  const items = ['stickers', 'marbles', 'books', 'cards', 'erasers'];

  for (let i = 0; i < count; i++) {
    const item = items[randomInt(0, items.length - 1)];

    if (grade <= 2) {
      // Grade 1-2: simple part-whole or comparison
      const problemType = randomInt(0, 1);
      if (problemType === 0) {
        const askWhole = randomInt(0, 1) === 1;
        if (askWhole) {
          const { answer, diagram } = partWholeScenario(true);
          problems.push({
            id: generateId(),
            type: 'singapore',
            operation: 'addition' as Operation,
            problemText: `How many ${item} are there in all?`,
            answer,
            category: 'bar-model',
            language: 'en',
            showCalculation: true,
            diagram,
          });
        } else {
          const nameA = names[randomInt(0, names.length - 1)];
          const { total, part, answer, diagram } = partWholeScenario(
            false,
            'red'
          );
          problems.push({
            id: generateId(),
            type: 'singapore',
            operation: 'subtraction' as Operation,
            problemText: `${nameA} has ${total} ${item}. ${part} are red. How many are not red?`,
            answer,
            category: 'bar-model',
            language: 'en',
            showCalculation: true,
            diagram,
          });
        }
      } else {
        const nameA = names[randomInt(0, names.length - 1)];
        const nameB = pickDifferentName(names, nameA);
        const askBigger = randomInt(0, 1) === 1;
        const { smaller, difference, answer, diagram } = differenceScenario(
          nameA,
          nameB,
          askBigger
        );
        problems.push({
          id: generateId(),
          type: 'singapore',
          operation: (askBigger ? 'addition' : 'subtraction') as Operation,
          problemText: askBigger
            ? `${nameB} has ${smaller} ${item}. ${nameA} has ${difference} more. How many does ${nameA} have?`
            : `How many more ${item} does ${nameA} have than ${nameB}?`,
          answer,
          category: 'bar-model',
          language: 'en',
          showCalculation: true,
          diagram,
        });
      }
    } else if (grade <= 4) {
      // Grade 3-4: multiple, 3-part split, fraction of a whole
      const variant = randomInt(0, 2);
      const nameA = names[randomInt(0, names.length - 1)];
      const nameB = pickDifferentName(names, nameA);
      if (variant === 0) {
        const { multiplier, total, answer, diagram } = multipleTotalScenario(
          nameA,
          nameB
        );
        problems.push({
          id: generateId(),
          type: 'singapore',
          operation: 'division' as Operation,
          problemText: `${nameA} has ${multiplier} times as many ${item} as ${nameB}. Together they have ${total}. How many does ${nameB} have?`,
          answer,
          category: 'bar-model',
          language: 'en',
          showCalculation: true,
          diagram,
        });
      } else if (variant === 1) {
        const { a, b, total, answer, diagram } = threePiecesScenario();
        problems.push({
          id: generateId(),
          type: 'singapore',
          operation: 'subtraction' as Operation,
          problemText: `A rope is ${total} cm. It is cut into 3 pieces. The first piece is ${a} cm and the second is ${b} cm. How long is the third piece?`,
          answer,
          unit: 'cm',
          category: 'bar-model',
          language: 'en',
          showCalculation: true,
          diagram,
        });
      } else {
        const { denom, total, answer, diagram } =
          fractionGivenScenario(EN_WORDS);
        problems.push({
          id: generateId(),
          type: 'singapore',
          operation: 'subtraction' as Operation,
          problemText: `${nameA} had ${total} ${item}. ${nameA} gave away 1/${denom} of them. How many are left?`,
          answer,
          category: 'bar-model',
          language: 'en',
          showCalculation: true,
          diagram,
        });
      }
    } else {
      // Grade 5-6: ratio, transfer, fraction of the remainder
      const variant = randomInt(0, 2);
      const nameA = names[randomInt(0, names.length - 1)];
      const nameB = pickDifferentName(names, nameA);
      if (variant === 0) {
        const { r1, r2, diff, answer, diagram } = ratioDifferenceScenario(
          nameA,
          nameB
        );
        problems.push({
          id: generateId(),
          type: 'singapore',
          operation: 'multiplication' as Operation,
          problemText: `The ratio of ${nameA}'s ${item} to ${nameB}'s ${item} is ${r1} : ${r2}. The difference is ${diff}. How many does ${nameA} have?`,
          answer,
          category: 'bar-model',
          language: 'en',
          showCalculation: true,
          diagram,
        });
      } else if (variant === 1) {
        const { aOriginal, bOriginal, answer, diagram } = transferScenario(
          nameA,
          nameB
        );
        problems.push({
          id: generateId(),
          type: 'singapore',
          operation: 'addition' as Operation,
          problemText: `${nameA} has ${aOriginal} ${item} and ${nameB} has ${bOriginal}. ${nameA} gives some to ${nameB} so they have the same number. How many does each have now?`,
          answer,
          category: 'bar-model',
          language: 'en',
          showCalculation: true,
          diagram,
        });
      } else {
        const { denom1, denom2, total, answer, diagram } =
          twoStepFractionScenario(EN_WORDS);
        problems.push({
          id: generateId(),
          type: 'singapore',
          operation: 'subtraction' as Operation,
          problemText: `There are ${total} ${item}. First, 1/${denom1} are used. Then 1/${denom2} of the remainder are given away. How many are left?`,
          answer,
          category: 'bar-model',
          language: 'en',
          showCalculation: true,
          diagram,
        });
      }
    }
  }

  problems.forEach((p) => {
    assertValidProblem(p, 'singapore-bar-model');
    assertValidSingaporeDiagram(p.diagram, p.answer, 'singapore-bar-model');
  });
  return problems;
}

/**
 * Number bond decomposition problems with visual diagrams.
 * Grade 5-6 stays text-only: bonds are no longer the main model at this stage.
 */
export function generateSingaporeNumberBond(
  grade: Grade,
  count: number
): SingaporeProblem[] {
  const problems: SingaporeProblem[] = [];
  const base = {
    type: 'singapore',
    category: 'number-bond',
    language: 'en',
    showCalculation: false,
  } as const;

  for (let i = 0; i < count; i++) {
    const variant = randomInt(0, grade <= 2 ? 1 : 2);
    if (grade <= 2) {
      const lower = grade === 1 ? 1 : 2;
      if (variant === 0) {
        const { whole, part, answer, diagram } = twoPartBondScenario(lower);
        problems.push({
          ...base,
          id: generateId(),
          operation: 'subtraction' as Operation,
          problemText:
            grade === 1
              ? `What is the missing number in the number bond?`
              : `${whole} is split into ${part} and another number. What is the other number?`,
          answer,
          diagram,
        });
      } else {
        const { whole, tens, answer, diagram } = tensOnesBondScenario(lower);
        problems.push({
          ...base,
          id: generateId(),
          operation: 'addition' as Operation,
          problemText:
            grade === 1
              ? `What is the missing part of ${whole}?`
              : `${tens} + ? = ${whole}. What is the missing number?`,
          answer,
          diagram,
        });
      }
    } else if (grade <= 4) {
      if (variant === 0) {
        const { whole, parts, hiddenIndex, answer, diagram } =
          placeValueBondScenario();
        problems.push({
          ...base,
          id: generateId(),
          operation: 'addition' as Operation,
          problemText: `${whole} = ${parts.map((p, idx) => (idx === hiddenIndex ? '?' : p)).join(' + ')}. What is the missing number?`,
          answer,
          diagram,
        });
      } else if (variant === 1) {
        const { whole, part, answer, diagram } = sumPartBondScenario();
        problems.push({
          ...base,
          id: generateId(),
          operation: 'subtraction' as Operation,
          problemText: `Two numbers add up to ${whole}. One number is ${part}. What is the other?`,
          answer,
          diagram,
        });
      } else {
        const { whole, partA, partB, answer, diagram } =
          threePartBondScenario();
        problems.push({
          ...base,
          id: generateId(),
          operation: 'subtraction' as Operation,
          problemText: `${whole} = ${partA} + ${partB} + ?. What is the missing number?`,
          answer,
          diagram,
        });
      }
    } else if (variant === 0) {
      const { whole, numerator, denominator, answer } = fractionSplitNumbers();
      problems.push({
        ...base,
        id: generateId(),
        operation: 'subtraction' as Operation,
        problemText: `${whole} items are split into ${numerator}/${denominator} and the rest. How many are in the rest?`,
        answer,
      });
    } else if (variant === 1) {
      const { whole, part, answer } = largeSplitNumbers();
      problems.push({
        ...base,
        id: generateId(),
        operation: 'subtraction' as Operation,
        problemText: `${whole} = ${part} + ?. What is the missing number?`,
        answer,
      });
    } else {
      const { target, part, answer } = complementNumbers();
      problems.push({
        ...base,
        id: generateId(),
        operation: 'subtraction' as Operation,
        problemText: `What number added to ${part} makes ${target}?`,
        answer,
      });
    }
  }

  problems.forEach((p) => {
    assertValidProblem(p, 'singapore-number-bond');
    assertValidSingaporeDiagram(p.diagram, p.answer, 'singapore-number-bond');
  });
  return problems;
}
