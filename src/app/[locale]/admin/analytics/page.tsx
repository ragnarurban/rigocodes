import { Eye, Heart, Inbox, Share2 } from "lucide-react";

import { getPostAnalytics } from "@/lib/post-queries";
import prisma from "@/lib/prisma";

import Stat from "../components/stat";

const Page = async () => {
  // getPostAnalytics checks the admin session first.
  const rows = await getPostAnalytics();
  const [messages, suggestions] = await Promise.all([
    prisma.message.count(),
    prisma.suggestion.count(),
  ]);

  const totals = rows.reduce(
    (sum, row) => ({
      views: sum.views + row.views,
      likes: sum.likes + row.likes,
      shares: sum.shares + row.shares,
    }),
    { views: 0, likes: 0, shares: 0 },
  );

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Posts" value={rows.length} />
        <Stat label="Views" value={totals.views} icon={Eye} />
        <Stat label="Likes" value={totals.likes} icon={Heart} />
        <Stat label="Shares" value={totals.shares} icon={Share2} />
        <Stat label="Messages" value={messages + suggestions} icon={Inbox} />
      </div>

      <div className="overflow-hidden rounded-md border border-border">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 mono text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3 text-left">Post</th>
              <th className="px-4 py-3 text-right">Views</th>
              <th className="px-4 py-3 text-right">Likes</th>
              <th className="px-4 py-3 text-right">Shares</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={4}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No posts yet.
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id} className="border-t border-border">
                <td className="px-4 py-3">
                  <div className="font-medium">{r.title}</div>
                  <div className="mono text-xs text-muted-foreground">
                    {r.category.name}
                  </div>
                </td>
                <td className="px-4 py-3 text-right mono">{r.views}</td>
                <td className="px-4 py-3 text-right mono">{r.likes}</td>
                <td className="px-4 py-3 text-right mono">{r.shares}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Page;
