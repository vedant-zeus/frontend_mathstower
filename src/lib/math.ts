export interface Question {
  id: string;
  text: string;
  options: string[];
  answer: string;
}

export const generateQuestion = (): Question => {
  const types = ['arithmetic', 'algebra', 'trigonometry'];
  const type = types[Math.floor(Math.random() * types.length)];

  if (type === 'arithmetic') {
    const a = Math.floor(Math.random() * 50) + 10;
    const b = Math.floor(Math.random() * 50) + 10;
    const ops = ['+', '-', '*'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    const text = `${a} ${op} ${b}`;
    let answer = 0;
    if (op === '+') answer = a + b;
    else if (op === '-') answer = a - b;
    else if (op === '*') answer = a * b;

    return createQuestion(text, answer.toString());
  }

  if (type === 'algebra') {
    const x = Math.floor(Math.random() * 10) + 2;
    const a = Math.floor(Math.random() * 5) + 1;
    const b = Math.floor(Math.random() * 20) + 1;
    const res = a * x + b;
    const text = `Solve for x: ${a}x + ${b} = ${res}`;
    return createQuestion(text, x.toString());
  }

  // Trigonometry
  const angles = [0, 30, 45, 60, 90];
  const angle = angles[Math.floor(Math.random() * angles.length)];
  const funcs = ['sin', 'cos'];
  const func = funcs[Math.floor(Math.random() * funcs.length)];
  const text = `${func}(${angle}°)`;
  let answer = "";
  if (func === 'sin') {
    if (angle === 0) answer = "0";
    if (angle === 30) answer = "1/2";
    if (angle === 45) answer = "1/√2";
    if (angle === 60) answer = "√3/2";
    if (angle === 90) answer = "1";
  } else {
    if (angle === 0) answer = "1";
    if (angle === 30) answer = "√3/2";
    if (angle === 45) answer = "1/√2";
    if (angle === 60) answer = "1/2";
    if (angle === 90) answer = "0";
  }

  return createQuestion(text, answer);
};

const createQuestion = (text: string, correct: string): Question => {
  const options = new Set<string>();
  options.add(correct);
  while (options.size < 4) {
    const rand = Math.floor(Math.random() * 100).toString();
    options.add(rand);
  }
  const shuffled = Array.from(options).sort(() => Math.random() - 0.5);
  return {
    id: Math.random().toString(36).substr(2, 9),
    text,
    options: shuffled,
    answer: correct
  };
};
