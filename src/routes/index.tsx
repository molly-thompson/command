import { Button } from "@base-ui/react";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  /**
   * Replace this component with your homepage or landing page,
   * then delete the `components/_DELETE_ME_intro-page/` folder.
   *
   * Happy coding!
   */
  return (
    <div className="flex min-h-screen items-center justify-center">
      Homepage!
      <Button>
        <a href="/login">Login</a>
      </Button>
    </div>
  );
}
