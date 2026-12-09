export const templates: Record<string, Record<string, string>> = {
  "Web studio": {
    "index.html":
      "<main>\n  <small>CODETOGETHER / WEB STUDIO</small>\n  <h1>Hello, together.</h1>\n  <p>Make your first change and open Preview.</p>\n</main>",
    "style.css":
      "body { background: #10111a; color: #dbe4fb; font: 18px system-ui; padding: 3rem; }\nh1 { color: #a3f4db; }",
    "main.js": "// Write client-side JavaScript here.\n",
  },
  JavaScript: {
    "main.js":
      '// Code alone. Build together.\nfunction greet(name) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(greet("world"));\n',
  },
  Python: {
    "main.py":
      'def greet(name):\n    return f"Hello, {name}!"\n\nprint(greet("world"))\n',
  },
  "C++": {
    "main.cpp":
      '#include <iostream>\n\nint main() {\n    std::cout << "Hello, together!\\n";\n    return 0;\n}\n',
  },
  Java: {
    "Main.java":
      'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, together!");\n    }\n}\n',
  },
  React: {
    "src/App.jsx":
      "export default function App() {\n  return <h1>Hello, together.</h1>;\n}\n",
    "src/main.jsx":
      'import React from "react";\nimport {createRoot} from "react-dom/client";\nimport App from "./App";\ncreateRoot(document.getElementById("root")).render(<App />);',
    "index.html":
      '<div id="root"></div><script type="module" src="/src/main.jsx"></script>',
    "package.json":
      '{"scripts":{"dev":"vite"},"dependencies":{"vite":"^7","react":"^19","react-dom":"^19"}}',
  },
  "Node.js": {
    "index.js": 'console.log("Hello from Node.js");\n',
    "package.json": '{"type":"module","scripts":{"start":"node index.js"}}',
  },
  "Data structures": {
    "stack.py":
      "class Stack:\n    def __init__(self):\n        self.items = []\n\n    def push(self, value):\n        self.items.append(value)\n\n    def pop(self):\n        return self.items.pop()\n",
  },
  Empty: {},
};
export const languages: Record<string, string> = {
  js: "javascript",
  jsx: "javascript",
  ts: "typescript",
  tsx: "typescript",
  py: "python",
  cpp: "cpp",
  c: "c",
  h: "c",
  java: "java",
  html: "html",
  css: "css",
  json: "json",
  md: "markdown",
  sql: "sql",
  go: "go",
  rs: "rust",
  php: "php",
  sh: "shell",
  txt: "plaintext",
};
export const lang = (path: string) =>
  languages[path.split(".").pop() || ""] || "plaintext";
export const runtimeIds: Record<string, number> = {
  javascript: 63,
  typescript: 74,
  python: 71,
  cpp: 54,
  c: 50,
  java: 62,
  go: 60,
  rust: 73,
  php: 68,
  shell: 46,
};
