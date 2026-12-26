 import express from "express";
import type { Request, Response, NextFunction } from "express";

interface Course {
  skill: string;
  title: string;
  url: string;
}

// Custom exception with an HTTP status code
class AppError extends Error {
  statusCode: number;
  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
  }
}

const courses: Course[] = [
  { skill: "javascript", title: "JavaScript.info", url: "https://javascript.info" },
  { skill: "react", title: "React Learn", url: "https://react.dev/learn" },
  { skill: "node", title: "Node.js Learn", url: "https://nodejs.org/en/learn" },
  { skill: "sql", title: "SQLBolt", url: "https://sqlbolt.com" }
];

// Typed Promise
function findCourse(skill: string): Promise<Course> {
  return new Promise<Course>((resolve, reject) => {
    setTimeout(() => {
      const course = courses.find((c) => c.skill === skill);
      if (course) resolve(course);
      else reject(new AppError(`No course found for "${skill}"`, 404));
    }, 300);
  });
}

const app = express();

 const page = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Course Recommendation</title>
</head>
<body style="font-family:Arial; text-align:center; margin-top:40px">
  <h2>Course Recommendation</h2>
  <select id="skill">
    <option value="">Choose a skill</option>
    <option value="javascript">JavaScript</option>
    <option value="react">React</option>
    <option value="node">Node.js</option>
    <option value="sql">SQL</option>
    <option value="java">Java (not available)</option>
  </select>
  <button id="btn">Recommend</button>
  <p id="result"></p>
  <script>
    document.getElementById("btn").onclick = async () => {
      const result = document.getElementById("result");
      result.textContent = "Loading...";
      try {
        const skill = document.getElementById("skill").value;
        const response = await fetch("/recommend?skill=" + encodeURIComponent(skill));
        const data = await response.json();
        if (!data.success) {
          result.textContent = data.message;
          return;
        }
        const link = document.createElement("a");
        link.href = data.course.url;
        link.target = "_blank";
        link.textContent = data.course.title;
        result.replaceChildren(link);
      } catch (error) {
        result.textContent = "Could not reach the server.";
      }
    };
  </script>
</body>
</html>`;

app.get("/", (_req: Request, res: Response) => {
  res.send(page);
});

// Async/await with try/catch
app.get("/recommend", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const skill = String(req.query.skill ?? "").trim().toLowerCase();
    if (!skill) throw new AppError("Query parameter 'skill' is required", 400);

    const course: Course = await findCourse(skill);
    res.json({ success: true, course });
  } catch (error: unknown) {
    next(error);
  }
});

// Central error handler
app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ success: false, message: error.message });
    return;
  }
  console.error(error);
  res.status(500).json({ success: false, message: "Internal server error" });
});

  const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log("Server running on port " + PORT));