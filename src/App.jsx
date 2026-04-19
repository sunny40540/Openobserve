import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

const ALGORITHMS = {
  bubble: {
    name: "Bubble Sort",
    complexity: "O(n²)",
    space: "O(1)",
    description: "Repeatedly swaps adjacent elements that are in the wrong order.",
  },
  selection: {
    name: "Selection Sort",
    complexity: "O(n²)",
    space: "O(1)",
    description: "Finds the minimum element and places it at the beginning each pass.",
  },
  insertion: {
    name: "Insertion Sort",
    complexity: "O(n²)",
    space: "O(1)",
    description: "Builds a sorted array one item at a time by inserting each element.",
  },
  merge: {
    name: "Merge Sort",
    complexity: "O(n log n)",
    space: "O(n)",
    description: "Divides array in half, sorts each half, then merges them together.",
  },
  quick: {
    name: "Quick Sort",
    complexity: "O(n log n)",
    space: "O(log n)",
    description: "Picks a pivot and partitions the array around it recursively.",
  },
};

function generateArray(size) {
  return Array.from({ length: size }, (_, i) => ({
    value: Math.floor(Math.random() * 90) + 10,
    id: i,
  }));
}

function* bubbleSort(arr) {
  const a = arr.map((x) => x.value);
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      yield { array: [...a], comparing: [j, j + 1], swapping: [] };
      if (a[j] > a[j + 1]) {
        [a[j], a[j + 1]] = [a[j + 1], a[j]];
        yield { array: [...a], comparing: [], swapping: [j, j + 1] };
      }
    }
  }
  yield { array: [...a], comparing: [], swapping: [], done: true };
}

function* selectionSort(arr) {
  const a = arr.map((x) => x.value);
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      yield { array: [...a], comparing: [minIdx, j], swapping: [] };
      if (a[j] < a[minIdx]) minIdx = j;
    }
    if (minIdx !== i) {
      [a[i], a[minIdx]] = [a[minIdx], a[i]];
      yield { array: [...a], comparing: [], swapping: [i, minIdx] };
    }
  }
  yield { array: [...a], comparing: [], swapping: [], done: true };
}

function* insertionSort(arr) {
  const a = arr.map((x) => x.value);
  const n = a.length;
  for (let i = 1; i < n; i++) {
    let key = a[i];
    let j = i - 1;
    while (j >= 0 && a[j] > key) {
      yield { array: [...a], comparing: [j, j + 1], swapping: [] };
      a[j + 1] = a[j];
      j--;
      yield { array: [...a], comparing: [], swapping: [j + 1, j + 2] };
    }
    a[j + 1] = key;
    yield { array: [...a], comparing: [], swapping: [] };
  }
  yield { array: [...a], comparing: [], swapping: [], done: true };
}

function* mergeSort(arr) {
  const a = arr.map((x) => x.value);
  function* helper(array, left, right) {
    if (right - left <= 1) return;
    const mid = Math.floor((left + right) / 2);
    yield* helper(array, left, mid);
    yield* helper(array, mid, right);
    const tmp = [];
    let i = left, j = mid;
    while (i < mid && j < right) {
      yield { array: [...a], comparing: [i, j], swapping: [] };
      if (array[i] <= array[j]) tmp.push(array[i++]);
      else tmp.push(array[j++]);
    }
    while (i < mid) tmp.push(array[i++]);
    while (j < right) tmp.push(array[j++]);
    for (let k = 0; k < tmp.length; k++) {
      array[left + k] = tmp[k];
      a[left + k] = tmp[k];
      yield { array: [...a], comparing: [], swapping: [left + k] };
    }
  }
  yield* helper(a, 0, a.length);
  yield { array: [...a], comparing: [], swapping: [], done: true };
}

function* quickSort(arr) {
  const a = arr.map((x) => x.value);
  function* partition(array, low, high) {
    const pivot = array[high];
    let i = low - 1;
    for (let j = low; j < high; j++) {
      yield { array: [...a], comparing: [j, high], swapping: [] };
      if (array[j] <= pivot) {
        i++;
        [array[i], array[j]] = [array[j], array[i]];
        a[i] = array[i]; a[j] = array[j];
        yield { array: [...a], comparing: [], swapping: [i, j] };
      }
    }
    [array[i + 1], array[high]] = [array[high], array[i + 1]];
    a[i + 1] = array[i + 1]; a[high] = array[high];
    yield { array: [...a], comparing: [], swapping: [i + 1, high] };
    return i + 1;
  }
  function* helper(array, low, high) {
    if (low < high) {
      let pivotIdx;
      const gen = partition(array, low, high);
      let result = gen.next();
      while (!result.done) { yield result.value; result = gen.next(); }
      pivotIdx = result.value;
      yield* helper(array, low, pivotIdx - 1);
      yield* helper(array, pivotIdx + 1, high);
    }
  }
  yield* helper(a, 0, a.length - 1);
  yield { array: [...a], comparing: [], swapping: [], done: true };
}

const GENERATORS = { bubble: bubbleSort, selection: selectionSort, insertion: insertionSort, merge: mergeSort, quick: quickSort };

export default function App() {
  const [arraySize, setArraySize] = useState(30);
  const [speed, setSpeed] = useState(50);
  const [algorithm, setAlgorithm] = useState("bubble");
  const [array, setArray] = useState(() => generateArray(30));
  const [currentStep, setCurrentStep] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [stepCount, setStepCount] = useState(0);

  const generatorRef = useRef(null);
  const timeoutRef = useRef(null);
  const runningRef = useRef(false);
  const speedRef = useRef(speed);
  useEffect(() => { speedRef.current = speed; }, [speed]);

  const reset = useCallback(() => {
    clearTimeout(timeoutRef.current);
    runningRef.current = false;
    setIsRunning(false);
    setIsDone(false);
    setCurrentStep(null);
    setStepCount(0);
    const newArr = generateArray(arraySize);
    setArray(newArr);
    generatorRef.current = null;
  }, [arraySize]);

  useEffect(() => { reset(); }, [arraySize, algorithm]);

  const runStep = useCallback(() => {
    if (!runningRef.current) return;
    if (!generatorRef.current) return;
    const result = generatorRef.current.next();
    if (result.done || result.value?.done) {
      setCurrentStep(result.value || null);
      setIsRunning(false);
      setIsDone(true);
      runningRef.current = false;
      return;
    }
    setCurrentStep(result.value);
    setStepCount((c) => c + 1);
    const delay = Math.max(5, 200 - speedRef.current * 1.9);
    timeoutRef.current = setTimeout(runStep, delay);
  }, []);

  const start = () => {
    if (isDone) return;
    if (!generatorRef.current) generatorRef.current = GENERATORS[algorithm](array);
    runningRef.current = true;
    setIsRunning(true);
    runStep();
  };

  const pause = () => {
    clearTimeout(timeoutRef.current);
    runningRef.current = false;
    setIsRunning(false);
  };

  const displayArray = currentStep?.array ?? array.map((x) => x.value);
  const comparing = currentStep?.comparing ?? [];
  const swapping = currentStep?.swapping ?? [];
  const maxVal = Math.max(...displayArray);

  const getBarColor = (idx) => {
    if (isDone) return "var(--done)";
    if (swapping.includes(idx)) return "var(--swap)";
    if (comparing.includes(idx)) return "var(--compare)";
    return "var(--bar)";
  };

  const algo = ALGORITHMS[algorithm];

  return (
    <div className="app">
      <header className="header">
        <div className="title-group">
          <span className="chip">CS Visualizer</span>
          <h1>Sorting Algorithms</h1>
        </div>
        <div className="algo-info">
          <span className="algo-name">{algo.name}</span>
          <span className="badge">{algo.complexity}</span>
          <span className="badge space-badge">Space {algo.space}</span>
        </div>
      </header>

      <div className="description">{algo.description}</div>

      <div className="visualizer">
        <div className="bars-container">
          {displayArray.map((val, idx) => (
            <div key={idx} className="bar-wrap" style={{ width: `${100 / displayArray.length}%` }}>
              <div className="bar" style={{ height: `${(val / maxVal) * 100}%`, backgroundColor: getBarColor(idx) }} />
            </div>
          ))}
        </div>
        <div className="legend">
          <span><span className="dot compare-dot" /> Comparing</span>
          <span><span className="dot swap-dot" /> Swapping</span>
          <span><span className="dot done-dot" /> Sorted</span>
          <span className="step-count">Steps: {stepCount}</span>
        </div>
      </div>

      <div className="controls">
        <div className="algo-buttons">
          {Object.entries(ALGORITHMS).map(([key, val]) => (
            <button key={key} className={`algo-btn ${algorithm === key ? "active" : ""}`}
              onClick={() => { if (!isRunning) setAlgorithm(key); }} disabled={isRunning}>
              {val.name}
            </button>
          ))}
        </div>
        <div className="sliders">
          <label>
            <span>Array Size: <strong>{arraySize}</strong></span>
            <input type="range" min="10" max="80" value={arraySize}
              onChange={(e) => setArraySize(Number(e.target.value))} disabled={isRunning} />
          </label>
          <label>
            <span>Speed: <strong>{speed < 33 ? "Slow" : speed < 66 ? "Medium" : "Fast"}</strong></span>
            <input type="range" min="1" max="100" value={speed}
              onChange={(e) => setSpeed(Number(e.target.value))} />
          </label>
        </div>
        <div className="action-buttons">
          <button className="btn secondary" onClick={reset} disabled={isRunning}>↺ Reset</button>
          {isRunning
            ? <button className="btn primary" onClick={pause}>⏸ Pause</button>
            : <button className="btn primary" onClick={start} disabled={isDone}>
                {stepCount > 0 ? "▶ Resume" : "▶ Sort"}
              </button>
          }
        </div>
      </div>
    </div>
  );
}
