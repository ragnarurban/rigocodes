import { BarChart3, FileText, Inbox, Lightbulb } from "lucide-react";

export type Category = "web-development" | "game-development" | "showcase";

/** Category options for the admin post editor; ids are the DB category keys. */
export const categories: {
  id: Category;
  label: string;
}[] = [
  { id: "web-development", label: "Web Development" },
  { id: "game-development", label: "Game Development" },
  { id: "showcase", label: "Showcase" },
];

export const TABS = [
  {
    id: "posts",
    label: "Posts",
    icon: FileText,
  },
  {
    id: "messages",
    label: "Messages",
    icon: Inbox,
  },
  {
    id: "suggestions",
    label: "Suggestions",
    icon: Lightbulb,
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: BarChart3,
  },
];
