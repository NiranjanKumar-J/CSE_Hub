import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import fs from "node:fs/promises";
import path from "node:path";

export async function POST(req: Request) {
  // Deployed file systems are not durable; write articles through Git instead.
  if (process.env.NODE_ENV !== "development" || process.env.ENABLE_LOCAL_CONTENT_EDITOR !== "true") {
    return NextResponse.json({ message: "Publishing is disabled. Add Markdown via Git and redeploy." }, { status: 403 });
  }
  const session = await getServerSession(authOptions);
  const adminEmail = process.env.CONTENT_ADMIN_EMAIL?.trim().toLowerCase();
  if (!adminEmail || session?.user?.email?.toLowerCase() !== adminEmail) {
    return NextResponse.json({ message: "Administrator login required." }, { status: 403 });
  }
  try {
    const { course, title, description, content } = await req.json();
    const allowed = ["dbms", "os", "evs", "nndl", "web_technologies"];
    if (!allowed.includes(course) || typeof title !== "string" || !title.trim() || title.length > 150 ||
        typeof description !== "string" || description.length > 500 ||
        typeof content !== "string" || !content.trim() || content.length > 100000) {
      return NextResponse.json({ message: "Invalid topic content." }, { status: 400 });
    }
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");
    if (!slug) return NextResponse.json({ message: "Invalid title." }, { status: 400 });
    const folder = path.join(process.cwd(), "content", course);
    await fs.mkdir(folder, { recursive: true });
    const markdown = "---\ntitle: " + JSON.stringify(title) + "\ndescription: " + JSON.stringify(description) + "\n---\n\n" + content;
    await fs.writeFile(path.join(folder, slug + ".md"), markdown, { encoding: "utf8", flag: "wx" });
    return NextResponse.json({ message: "Topic saved locally.", slug });
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "EEXIST")
      return NextResponse.json({ message: "Topic already exists." }, { status: 409 });
    return NextResponse.json({ message: "Failed to save topic." }, { status: 500 });
  }
}
