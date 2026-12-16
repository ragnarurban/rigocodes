import { site } from "@/config/site";
import { Link } from "@/navigation";

function Logo() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2 font-heading text-lg font-semibold tracking-tight"
    >
      <span>
        rigo<span className="text-primary">.</span>dev
      </span>
      <span className="sr-only">{site.name}</span>
    </Link>
  );
}

export default Logo;
