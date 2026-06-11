const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 4000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const DATA_FILE = path.join(__dirname, "data", "tasks.json");

// helpers
function getTasks() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// routes
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get("/api/tasks", (req, res) => {
  res.json(getTasks());
});

app.post("/api/tasks", (req, res) => {
  const tasks = getTasks();

  if (!req.body.text) {
    return res.status(400).json({ error: "Task text required" });
  }

  const task = {
    id: Date.now(),
    text: req.body.text,
    completed: false
  };

  tasks.push(task);
  saveTasks(tasks);

  res.json(task);
});

app.delete("/api/tasks/:id", (req, res) => {
  let tasks = getTasks();
  tasks = tasks.filter(t => t.id != req.params.id);
  saveTasks(tasks);
  res.json({ message: "deleted" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});