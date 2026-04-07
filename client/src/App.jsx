import { useAuth } from "./hooks/queries/useAuth";
import AppRoutes from "./routes/AppRoutes";

const App = () => {
  useAuth();
  return <AppRoutes />;
};

export default App;
