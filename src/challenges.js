import jsep from "jsep";

// Each row provides the task, an incomplete expression, a reference and four inputs.
export const challenges = {
  "react-intro": [
    "Render one card per product and one header. Return the total component count.",
    "products",
    "products + 1",
    [0, 4, 1, 12],
  ],
  props: [
    "Build the badge text by prefixing label with @.",
    "label",
    "'@' + label",
    ["Dev", "Ana", "A B", ""],
  ],
  hooks: ["Toggle the boolean open state.", "open", "!open", [true, false]],
  arrays: [
    "Return the final item in a non-empty array.",
    "items[0]",
    "items[items.length - 1]",
    [[2, 8], [5], [4, 3, 0], [9, -2]],
  ],
  lists: [
    "Read the next node’s value, or null for the tail.",
    "node.value",
    "node.next ? node.next.value : null",
    [
      { value: 1, next: { value: 2 } },
      { value: 9, next: null },
      { value: 8, next: { value: 0 } },
      { value: 0, next: null },
    ],
  ],
  trees: [
    "Return true for a leaf with both children null.",
    "!node.left",
    "!node.left && !node.right",
    [
      { left: null, right: 1 },
      { left: null, right: null },
      { left: 2, right: null },
      { left: 1, right: 3 },
    ],
  ],
  python: [
    "Return the first character of a non-empty word.",
    "word",
    "word[0]",
    ["code", "abc", "Z", "42"],
  ],
  pandas: [
    "Return the mean of exactly three values.",
    "row[0]",
    "(row[0]+row[1]+row[2])/3",
    [
      [1, 2, 3],
      [0, 0, 0],
      [3, 3, 6],
      [-3, 3, 0],
    ],
  ],
  "ml-intro": [
    "Return true if the predicted class matches the label.",
    "pair.label",
    "pair.prediction === pair.label",
    [
      { prediction: 1, label: 0 },
      { prediction: 0, label: 0 },
      { prediction: 1, label: 1 },
      { prediction: 0, label: 1 },
    ],
  ],
  ux: [
    "A touch target needs at least 44 pixels on each side. Does it qualify?",
    "box.w >= 44",
    "box.w >= 44 && box.h >= 44",
    [
      { w: 44, h: 43 },
      { w: 44, h: 44 },
      { w: 40, h: 70 },
      { w: 70, h: 80 },
    ],
  ],
  figma: [
    "Return the width of three equal frames with two 8px gaps between them.",
    "width * 3",
    "width * 3 + 16",
    [20, 100, 50, 80],
  ],
  node: [
    "Return true when the callback error is null.",
    "error",
    "error === null",
    ["timeout", null, "offline", ""],
  ],
  express: [
    "Return status 200 when the resource exists and 404 otherwise.",
    "found",
    "found ? 200 : 404",
    [true, false],
  ],
  cloud: [
    "Compute the cost of billed hours at the given hourly rate.",
    "bill.hours",
    "bill.hours * bill.rate",
    [
      { hours: 2, rate: 5 },
      { hours: 0, rate: 3 },
      { hours: 7, rate: 0 },
      { hours: 8, rate: 2 },
    ],
  ],
  aws: [
    "Return 'S3' for a file and 'EC2' for a server.",
    "kind",
    "kind === 'file' ? 'S3' : 'EC2'",
    ["file", "server"],
  ],
  regression: [
    "Predict y with slope 3 and intercept -2.",
    "3 * x",
    "3 * x - 2",
    [0, 2, -1, 10],
  ],
  classification: [
    "Assign class 1 at probability 0.5 or above, else 0.",
    "p",
    "p >= 0.5 ? 1 : 0",
    [0.5, 0.49, 0, 0.99],
  ],
  cpp: [
    "Return the remainder after dividing n by 5.",
    "n",
    "n % 5",
    [6, 0, 15, 49],
  ],
  stl: [
    "Return the smallest value in an ascending sorted vector.",
    "values",
    "values[0]",
    [[1, 2], [-8, 0, 1], [0], [6, 6]],
  ],
  docker: [
    "Return the host port from a [host, container] mapping.",
    "ports[1]",
    "ports[0]",
    [
      [8080, 80],
      [443, 443],
      [5173, 3000],
      [80, 8080],
    ],
  ],
  kubernetes: [
    "Return the additional pods needed to reach the desired count. Never return a negative number.",
    "pods.desired",
    "pods.desired > pods.ready ? pods.desired - pods.ready : 0",
    [
      { desired: 3, ready: 1 },
      { desired: 1, ready: 4 },
      { desired: 2, ready: 2 },
      { desired: 5, ready: 0 },
    ],
  ],
  kotlin: [
    "Return 'Guest' for null. Preserve even an empty string.",
    "name",
    "name === null ? 'Guest' : name",
    [null, "", "Asha", "0"],
  ],
  android: [
    "Enable the submit button only when valid and not loading.",
    "form.valid",
    "form.valid && !form.loading",
    [
      { valid: true, loading: true },
      { valid: true, loading: false },
      { valid: false, loading: true },
      { valid: false, loading: false },
    ],
  ],
  network: [
    "Allow access only when both password and second factor are verified.",
    "auth.password",
    "auth.password && auth.factor",
    [
      { password: true, factor: false },
      { password: true, factor: true },
      { password: false, factor: true },
      { password: false, factor: false },
    ],
  ],
  ethics: [
    "Return true only for explicitly approved, in-scope actions.",
    "request.approved",
    "request.approved && request.inScope",
    [
      { approved: true, inScope: false },
      { approved: false, inScope: true },
      { approved: true, inScope: true },
      { approved: false, inScope: false },
    ],
  ],
  sql: [
    "Write a WHERE-style filter. Keep active users aged 18 or older.",
    "row.active",
    "row.active && row.age >= 18",
    [
      { active: true, age: 17 },
      { active: false, age: 23 },
      { active: true, age: 18 },
      { active: true, age: 40 },
    ],
  ],
  joins: [
    "A LEFT JOIN returns one row per match, or one row with NULL if unmatched. Return the output row count for one left row.",
    "matches",
    "matches || 1",
    [0, 2, 1, 9],
  ],
  ai: [
    "Return 'review' below 80% confidence, otherwise 'accept'.",
    "confidence",
    "confidence < 80 ? 'review' : 'accept'",
    [80, 79, 100, 0],
  ],
  "ai-use": [
    "Return true to recommend an item when its category matches the preferred category.",
    "item.category",
    "item.category === item.preferred",
    [
      { category: "art", preferred: "music" },
      { category: "music", preferred: "music" },
      { category: "math", preferred: "math" },
      { category: "math", preferred: "art" },
    ],
  ],
  mongo: [
    "Return the city from the embedded profile document.",
    "doc.profile",
    "doc.profile.city",
    [
      { profile: { city: "Delhi" } },
      { profile: { city: "Pune" } },
      { profile: { city: "Goa" } },
    ],
  ],
  mern: [
    "Return the length of the items array from an API response.",
    "response.items",
    "response.items.length",
    [{ items: [] }, { items: [3, 4] }, { items: [1] }, { items: [2, 4, 6] }],
  ],
};

// Interpret only a small expression language over our own JSON fixtures.
const ops = new Map(
  Object.entries({
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    "*": (a, b) => a * b,
    "/": (a, b) => a / b,
    "%": (a, b) => a % b,
    "===": (a, b) => a === b,
    "!==": (a, b) => a !== b,
    ">": (a, b) => a > b,
    "<": (a, b) => a < b,
    ">=": (a, b) => a >= b,
    "<=": (a, b) => a <= b,
  }),
);
function evaluate(node, name, input) {
  const read = (n) => evaluate(n, name, input);
  switch (node.type) {
    case "Identifier":
      if (node.name === name) return input;
      break;
    case "Literal":
      return node.value;
    case "UnaryExpression":
      if (node.operator === "!") return !read(node.argument);
      if (node.operator === "-") return -read(node.argument);
      break;
    case "ConditionalExpression":
      return read(node.test) ? read(node.consequent) : read(node.alternate);
    case "MemberExpression": {
      const object = read(node.object);
      const key = node.computed ? read(node.property) : node.property.name;
      if (
        object != null &&
        ["string", "number"].includes(typeof key) &&
        Object.hasOwn(object, key)
      )
        return object[key];
      throw Error("Check the property name or index.");
    }
    case "BinaryExpression": {
      const a = read(node.left);
      if (node.operator === "&&") return a && read(node.right);
      if (node.operator === "||") return a || read(node.right);
      if (ops.has(node.operator))
        return ops.get(node.operator)(a, read(node.right));
    }
  }
  throw Error("Use the given input and expression operators only.");
}
export function runChallenge(id, code) {
  const [, starter, solution, inputs] = challenges[id];
  const name = starter.match(/[a-zA-Z]+/)[0];
  const expr = jsep(code),
    reference = jsep(solution);
  return inputs.map((input) => {
    const expected = evaluate(reference, name, input);
    const actual = evaluate(expr, name, input);
    return {
      input,
      expected,
      actual:
        Number.isFinite(actual) || typeof actual !== "number"
          ? actual
          : String(actual),
      passed: actual === expected,
    };
  });
}
