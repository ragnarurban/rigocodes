import { Link } from "@/navigation";

type Props = {
  title: string;
  description: string;
  backHref: string;
  backLabel: string;
};

const NotFoundView = ({ title, description, backHref, backLabel }: Props) => {
  return (
    <section className="container-prose py-24 text-center md:py-32">
      <p className="font-mono text-sm text-primary">404</p>
      <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight md:text-5xl">
        {title}
      </h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground">
        {description}
      </p>
      <Link
        href={backHref}
        className="mt-8 inline-block link-print text-sm text-muted-foreground"
      >
        ← {backLabel}
      </Link>
    </section>
  );
};

export default NotFoundView;
