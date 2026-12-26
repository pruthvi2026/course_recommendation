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

app.get("/", (_req: Request, res: Response) => {
  res.send("Course Recommendation API. Try /recommend?skill=react");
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

app.listen(3000, () => console.log("Server running at http://localhost:3000")); 