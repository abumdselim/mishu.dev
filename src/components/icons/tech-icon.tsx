import {
  siTypescript,
  siJavascript,
  siGo,
  siPython,
  siRust,
  siGnubash,
  siReact,
  siNextdotjs,
  siTailwindcss,
  siFramer,
  siStorybook,
  siVitest,
  siNodedotjs,
  siPostgresql,
  siRedis,
  siGraphql,
  siPrisma,
  siClickhouse,
  siDocker,
  siKubernetes,
  siTerraform,
  siGithubactions,
  siVercel,
  siGithub,
  siInstagram,
  siX,
  siStripe,
  siSocketdotio,
  siPytorch,
  siHuggingface,
  siFigma,
  siGrafana,
  siSentry,
  siMysql,
  siPhp,
} from "simple-icons";

type BrandIcon = { title: string; path: string };

/* Official marks from simple-icons (monochrome, fill = currentColor) */
const official: Record<string, BrandIcon> = {
  typescript: siTypescript,
  javascript: siJavascript,
  go: siGo,
  python: siPython,
  rust: siRust,
  gnubash: siGnubash,
  react: siReact,
  nextdotjs: siNextdotjs,
  tailwindcss: siTailwindcss,
  framer: siFramer,
  storybook: siStorybook,
  vitest: siVitest,
  nodedotjs: siNodedotjs,
  postgresql: siPostgresql,
  redis: siRedis,
  graphql: siGraphql,
  prisma: siPrisma,
  clickhouse: siClickhouse,
  docker: siDocker,
  kubernetes: siKubernetes,
  terraform: siTerraform,
  githubactions: siGithubactions,
  vercel: siVercel,
  github: siGithub,
  instagram: siInstagram,
  x: siX,
  stripe: siStripe,
  socketdotio: siSocketdotio,
  pytorch: siPytorch,
  huggingface: siHuggingface,
  figma: siFigma,
  grafana: siGrafana,
  sentry: siSentry,
  mysql: siMysql,
  php: siPhp,
};

/* Hand-drawn professional marks for brands not in simple-icons */
const bespoke: Record<string, BrandIcon> = {
  amazonwebservices: {
    title: "AWS",
    path: "M5.1 8.7c0-.3.1-.5.4-.5h1.6c.3 0 .4.2.5.5l1.6 6.4c.1.3 0 .5-.3.5H7.7c-.3 0-.4-.2-.5-.5l-.3-1.5H5.4l-.3 1.5c-.1.3-.2.5-.5.5H3.4c-.3 0-.4-.2-.3-.5l2-6.4Zm1 3.6h.9l-.4-2.3-.5 2.3Zm5-3.9c1.6-.9 3.6-.6 4.5.7.9 1.2.7 3-.4 4.1l-1.6 1.6c-.2.2-.4.2-.6 0l-1.5-1.5c-1.2-1.2-1.4-3.1-.4-4.3v-.6Zm1.5 1.3c-.5.5-.5 1.3 0 1.8l.9.9.9-.9c.5-.5.5-1.3 0-1.8-.5-.4-1.3-.4-1.8 0Zm6.3-1.5c.3 0 .5.2.5.5v4.6h1.4c.3 0 .5.2.5.5v1.1c0 .3-.2.5-.5.5h-3.4c-.3 0-.5-.2-.5-.5V9.2c0-.3.2-.5.5-.5h1.5ZM3.2 17.6c2.5 1.9 5.6 2.9 8.8 2.9s6.3-1 8.8-2.9c.3-.2.6-.1.8.1.2.3.2.6-.1.8-2.7 2.1-6 3.2-9.5 3.2S5.1 20.6 2.4 18.5c-.3-.2-.3-.5-.1-.8.2-.2.5-.3.9-.1Z",
  },
  linkedin: {
    title: "LinkedIn",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z",
  },
  mail: {
    title: "Email",
    path: "M4 5h16c.6 0 1 .4 1 1v12c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1V6c0-.6.4-1 1-1Zm1 2.4v9.6h14V7.4l-6.4 4.8c-.4.3-.8.3-1.2 0L5 7.4Zm1.9 0L12 11l5.1-3.6H6.9Z",
  },
  grpc: {
    title: "gRPC",
    path: "M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9L12 3Zm0 2.1L6 8.6v6.8l6 3.5 6-3.5V8.6l-6-3.5Zm-2.6 4h3.1c1.3 0 2.2.9 2.2 2.1 0 .9-.5 1.7-1.3 2l1.4 2.7h-1.9l-1.2-2.4h-.5v2.4H9.4V9.1Zm1.8 1.6v1.3h1c.4 0 .7-.3.7-.7s-.3-.6-.7-.6h-1Z",
  },
};

export function TechIcon({
  slug,
  size = 16,
  className,
}: {
  slug: string;
  size?: number;
  className?: string;
}) {
  const icon = official[slug] ?? bespoke[slug];
  const title = icon?.title ?? slug;

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      role="img"
      aria-label={title}
      className={"shrink-0 " + (className ?? "")}
    >
      <title>{title}</title>
      <path
        d={
          icon?.path ??
          // Typographic fallback: letter tile
          "M4 4h16c.6 0 1 .4 1 1v14c0 .6-.4 1-1 1H4c-.6 0-1-.4-1-1V5c0-.6.4-1 1-1Zm4 4.5v7h1.6v-2.6h1.5c1.3 0 2.2-.9 2.2-2.2 0-1.3-.9-2.2-2.2-2.2H8Zm1.6 1.4h1.2c.5 0 .8.3.8.8s-.3.8-.8.8H9.6v-1.6Z"
        }
      />
    </svg>
  );
}

export function techIconTitle(slug: string): string {
  return official[slug]?.title ?? bespoke[slug]?.title ?? slug;
}
