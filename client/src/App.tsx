import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Home from "./pages/Home";
import Roster from "./pages/Roster";
import Payroll from "./pages/Payroll";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";
import Announcements from "./pages/Announcements";
import Employees from "./pages/Employees";
import Guide from "./pages/Guide";

function Router() {
  return (
    <DashboardLayout>
      <Switch>
        <Route path={"/"} component={Home} />
        <Route path={"/roster"} component={Roster} />
        <Route path={"/payroll"} component={Payroll} />
        <Route path={"/inventory"} component={Inventory} />
        <Route path={"/reports"} component={Reports} />
        <Route path={"/announcements"} component={Announcements} />
        <Route path={"/employees"} component={Employees} />
        <Route path={"/guide"} component={Guide} />
        <Route path={"/404"} component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </DashboardLayout>
  );
}

// NOTE: About Theme
// - First choose a default theme according to your design style (dark or light bg), than change color palette in index.css
//   to keep consistent foreground/background color across components
// - If you want to make theme switchable, pass `switchable` ThemeProvider and use `useTheme` hook

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        // switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
