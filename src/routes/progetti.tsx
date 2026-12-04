import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/progetti")({
  component: ProjectsLayout,
});

function ProjectsLayout() {
  return <Outlet />;
}
