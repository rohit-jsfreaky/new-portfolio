import OnyxPortfolio from "./OnyxPortfolio";

// Tiny path router: "/" is the portfolio, "/blog" the post list, "/blog/<slug>" a post.
// Each blog URL also gets its own static HTML at build time (see vite.config.js).
function routeFor(pathname) {
  const path = pathname.replace(/\/+$/, "");
  if (path === "/blog") return { page: "blog" };
  const match = path.match(/^\/blog\/([a-z0-9-]+)$/);
  if (match) return { page: "post", slug: match[1] };
  return { page: "home" };
}

const App = () => <OnyxPortfolio route={routeFor(window.location.pathname)} />;

export default App;
