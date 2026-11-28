export interface LessonSeoMeta {
  /** SERP-optimized <meta name="description"> (target 135–158 chars, complete sentences, no truncation). */
  description: string;
  /** Primary search topics for structured data (`LearningResource.keywords`). */
  keywords: string[];
}

/**
 * Hand-crafted SERP descriptions and keywords for every lesson.
 * Page `<title>` uses the lesson's own `title` so browser tabs stay consistent with the UI.
 */
export const LESSON_SEO: Record<string, LessonSeoMeta> = {
  // Section 1: Sorting
  'sort-ascending': {
    description:
      "Learn how Python's list.sort() sorts lists in ascending order in-place in O(n log n) time, why it returns None, and practice with interactive browser tests.",
    keywords: ['python list sort', 'list.sort()', 'sort ascending python', 'python timsort'],
  },
  'sort-descending': {
    description:
      'Sort lists of numbers or strings in descending order in Python with reverse=True. See Timsort stability, examples, and practice free in your browser.',
    keywords: ['python sort descending', 'reverse=True', 'sort list reverse python'],
  },
  'sort-custom': {
    description:
      'Sort Python lists by length, absolute value, or tuple keys using list.sort(key=...). Learn decorate-sort-undecorate and practice with live browser tests.',
    keywords: ['python sort key', 'custom sort python', 'list.sort key function'],
  },
  'sort-lambda': {
    description:
      'Use Python lambda functions with sort(key=lambda x: ...) for concise multi-key and custom sorting. Run examples and solve interactive tests in your browser.',
    keywords: ['python sort lambda', 'sort key lambda python', 'lambda sorting'],
  },
  'sorted-copy': {
    description:
      "Compare Python's sorted() and list.sort(): return a new sorted list from any iterable without mutating the original. Practice free in our browser editor.",
    keywords: ['python sorted vs sort', 'sorted() python', 'non mutating sort python'],
  },

  // Section 2: Pythonic Code
  unpacking: {
    description:
      'Master Python sequence unpacking, variable swaps (a, b = b, a), and starred *rest targets with concise examples. Try interactive exercises in your browser.',
    keywords: ['python unpacking', 'tuple unpacking python', 'starred unpacking python'],
  },
  'loop-unpacking': {
    description:
      'Unpack tuples, coordinates, graph edges (u, v, w), and intervals directly in Python for loops for cleaner code. Practice free in our in-browser editor.',
    keywords: ['python loop unpacking', 'for loop unpack tuple python', 'unpack pairs python'],
  },
  enumerate: {
    description:
      "Replace range(len(arr)) with Python's enumerate() to get index and value pairs cleanly, including custom start indices. Practice live in your browser.",
    keywords: ['python enumerate', 'enumerate with index python', 'enumerate start python'],
  },
  zip: {
    description:
      "Use Python's zip() to iterate two or more lists in parallel in O(1) extra space, plus handle unequal lengths. Run examples & interactive tests in your browser.",
    keywords: ['python zip', 'zip two lists python', 'iterate multiple lists python'],
  },
  inequality: {
    description:
      'Write clean range and bounds checks in Python using chained comparisons like 0 <= r < rows without repeating variables. Practice free in your browser.',
    keywords: ['python chained comparison', 'python range check', 'python inequality chaining'],
  },
  'min-max-shortcut': {
    description:
      "Replace verbose if/else checks with Python's min() and max() to clamp values and track running bests in DP and sliding windows. Practice in your browser.",
    keywords: ['python min max', 'clamp value python', 'running max python'],
  },

  // Section 3: Lists
  'resizable-list-part-1': {
    description:
      'Learn the O(1) vs O(n) time complexity of Python list append(), pop(), and insert() to avoid hidden O(n²) bottlenecks. Practice live in your browser.',
    keywords: ['python list time complexity', 'list append pop insert python', 'python dynamic array'],
  },
  'resizable-list-part-2': {
    description:
      'Understand Python list extend(), remove(), and index() behavior, ValueError edge cases, and O(n) loop pitfalls. Practice with interactive browser tests.',
    keywords: ['python list extend', 'python list remove index', 'list methods time complexity'],
  },
  'list-concat': {
    description:
      'Concatenate lists in Python without mutating originals using +, and learn why + inside loops is O(n²) vs O(m) extend(). Try interactive browser exercises.',
    keywords: ['python concatenate lists', 'python list plus vs extend', 'combine two lists python'],
  },
  'list-initialization': {
    description:
      'Pre-allocate fixed-size Python lists for DP tables and visited arrays with [0] * n, and avoid the [[]] * n aliasing trap. Practice free in your browser.',
    keywords: ['initialize list python', 'python list of zeros', 'python list repetition'],
  },
  'list-clone': {
    description:
      'Copy lists safely in Python using .copy(), [:], list(), and copy.deepcopy() for nested lists to avoid silent mutation bugs. Practice in your browser.',
    keywords: ['python copy list', 'shallow copy vs deep copy python', 'clone list python'],
  },
  'list-comprehension': {
    description:
      'Learn Python list comprehension syntax with if conditions, if/else expressions, and examples. Practice free in our interactive in-browser editor with tests.',
    keywords: [
      'python list comprehension',
      'python list comprehension if else',
      'python list comprehension with if',
      'python list comprehension syntax',
      'python list comprehension with condition',
    ],
  },

  // Section 4: Stacks and Queues
  'stack-push-and-pop': {
    description:
      'Implement a LIFO stack in Python using list.append() and list.pop() in O(1) amortized time, with peek and empty checks. Practice live in your browser.',
    keywords: ['python stack', 'python stack push pop', 'implement stack in python'],
  },
  'queue-enqueue-and-dequeue': {
    description:
      'Build an O(1) FIFO queue in Python with collections.deque (append & popleft) instead of slow O(n) list.pop(0). Essential for BFS — practice in your browser.',
    keywords: ['python queue deque', 'collections.deque popleft', 'python bfs queue'],
  },
  'double-ended-queue': {
    description:
      "Master Python's collections.deque for O(1) append, appendleft, pop, and popleft in sliding window and 0-1 BFS problems. Practice free in your browser.",
    keywords: ['python deque', 'double ended queue python', 'collections.deque methods'],
  },

  // Section 5: 2-D Lists
  'multi-dimensional-list': {
    description:
      'Work with 2D lists and matrices in Python using grid[row][col], row/column traversal, and jagged arrays. Practice with interactive in-browser tests.',
    keywords: ['python 2d list', 'python matrix indexing', 'multi dimensional list python'],
  },
  '2d-grid': {
    description:
      "Avoid Python's classic [[0] * cols] * rows reference bug when creating a 2D matrix. Learn the safe initialization pattern and practice in your browser.",
    keywords: ['python initialize 2d list', 'python 2d grid bug', 'create 2d array python'],
  },
  'nested-list-comprehension': {
    description:
      'Build 2D grids, DP tables, and matrices cleanly with Python nested list comprehensions. Learn row/col syntax and solve interactive exercises in your browser.',
    keywords: ['python nested list comprehension', '2d list comprehension python', 'matrix comprehension python'],
  },

  // Section 6: Hashmaps and Hashsets
  'hash-map-basics': {
    description:
      'Master Python dict as an O(1) hash map: lookup, .get(), .pop(), insertion order, and frequency patterns. Practice free with interactive in-browser tests.',
    keywords: ['python hash map', 'python dict operations', 'python dict get pop'],
  },
  'default-dict': {
    description:
      "Simplify frequency counting and graph adjacency lists with Python's defaultdict(int) and defaultdict(list), plus avoid missing-key pitfalls. Practice online.",
    keywords: ['python defaultdict', 'collections.defaultdict', 'defaultdict list int python'],
  },
  counter: {
    description:
      "Use Python's collections.Counter for frequency maps, most_common(k), and anagram checks in O(n) time. Run examples and interactive tests in your browser.",
    keywords: ['python counter', 'collections.Counter', 'count frequency python'],
  },
  'dict-comprehension': {
    description:
      'Build Python dictionaries in one line with {k: v for ... if ...} syntax, key-value inversion, and filtering. Practice free in our interactive browser editor.',
    keywords: ['python dict comprehension', 'dictionary comprehension python', 'dict comprehension if'],
  },
  'dict-items': {
    description:
      'Iterate over Python dictionary keys and values cleanly with .items() and tuple unpacking, plus .keys() and .values() views. Practice live in your browser.',
    keywords: ['python dict items', 'iterate dictionary python', 'dict keys values items python'],
  },
  'hash-set-basics': {
    description:
      'Use Python sets for O(1) membership checks, deduplication, .add(), .remove(), and .discard() without KeyError. Practice with interactive in-browser tests.',
    keywords: ['python hash set', 'python set operations', 'python set discard vs remove'],
  },
  'set-comprehension': {
    description:
      'Create unique lookup sets in one line with Python set comprehensions {expr for x in iterable if cond}. Run examples and solve browser exercises for free.',
    keywords: ['python set comprehension', 'set comprehension syntax python', 'set comprehension if'],
  },
  'tuple-keys': {
    description:
      "Fix TypeError: unhashable type 'list' in Python by using immutable tuples as dict keys and set elements for coordinates and memoization. Practice online.",
    keywords: ['python tuple as dict key', 'unhashable type list python', 'hashable python'],
  },

  // Section 7: Heaps / Priority Queues
  'heap-push': {
    description:
      "Learn how Python's heapq module builds a min-heap on a list with O(log n) heappush() and O(1) heap[0] peek. Practice free in our interactive browser editor.",
    keywords: ['python heapq', 'python heapq heappush', 'python min heap priority queue'],
  },
  'heap-pop': {
    description:
      'Remove and return the smallest item from a Python min-heap in O(log n) with heapq.heappop(). Understand heap sort and practice live in your browser.',
    keywords: ['python heapq heappop', 'pop min heap python', 'heapq time complexity'],
  },
  heapify: {
    description:
      'Convert an unsorted list into a valid min-heap in-place in O(n) time with heapq.heapify(), and learn why it beats O(n log n) pushes. Practice in your browser.',
    keywords: ['python heapq heapify', 'why is heapify O(n)', 'build heap python'],
  },
  'max-heap': {
    description:
      'Implement a max-heap in Python using heapq by negating values on push and pop (plus Python 3.14 max-heap APIs). Practice free with interactive browser tests.',
    keywords: ['python max heap', 'max heap heapq python', 'python max heap negation'],
  },
  'custom-heap': {
    description:
      "Prioritize objects in Python's heapq without a key parameter using (priority, tie_breaker, item) tuples. Avoid TypeError crashes and practice in your browser.",
    keywords: ['python heapq custom key', 'python priority queue tuple', 'heapq tie breaker'],
  },
  'heap-n-smallest': {
    description:
      "Find the k smallest elements in Python with heapq.nsmallest(k, iterable, key=...) or a bounded O(n log k) max-heap. Practice free in your browser.",
    keywords: ['python heapq nsmallest', 'k smallest elements python', 'heapq nsmallest key'],
  },
  'heap-n-largest': {
    description:
      "Get the k largest items in descending order with Python's heapq.nlargest(k, iterable, key=...) without sorting everything. Try interactive browser tests.",
    keywords: ['python heapq nlargest', 'k largest elements python', 'heapq nlargest key'],
  },

  // Section 8: Sorted Dicts and Sorted Sets
  'sorted-dict-basics': {
    description:
      "Use Python's SortedDict from sortedcontainers for O(log n) sorted keys, bisect_left, and peekitem() — like C++ std::map or Java TreeMap. Practice online.",
    keywords: ['python SortedDict', 'sortedcontainers SortedDict', 'python treemap equivalent'],
  },
  'sorted-set-basics': {
    description:
      "Use Python's SortedSet from sortedcontainers for unique sorted elements with O(log n) add, discard, bisect, and indexing. Practice live in your browser.",
    keywords: ['python SortedSet', 'sortedcontainers SortedSet', 'python treeset equivalent'],
  },

  // Section 9: Classes and Recursion
  'classes-and-objects': {
    description:
      'Write clean Python classes with __init__, self, and instance attributes for data structure design problems like Min Stack and Trie. Practice in your browser.',
    keywords: ['python classes and objects', 'python __init__ self', 'python class interview'],
  },
  'node-classes': {
    description:
      'Build linked-list and binary tree nodes in Python with default None references and safe attribute traversal. Practice free in our in-browser Python editor.',
    keywords: ['python ListNode', 'python TreeNode', 'linked list node class python'],
  },
  'comparing-and-hashing-objects': {
    description:
      "Understand Python's default object identity vs custom __eq__ and __hash__ so custom objects work safely in sets and dicts. Practice live in your browser.",
    keywords: ['python __eq__ __hash__', 'python object equality hashing', 'custom object in set python'],
  },
  'nested-functions-and-nonlocal': {
    description:
      "Use nested helper functions and Python's nonlocal keyword for clean recursive DFS on trees and graphs without passing extra state. Practice in your browser.",
    keywords: ['python nonlocal', 'python nested function closure', 'python dfs nonlocal'],
  },
};
