import "./App.css";
import { SessionFlow } from "./features/session/SessionFlow";

function App() {
  return (
    <div className="app-shell">
      <main className="app-main">
        <SessionFlow />
      </main>
      <footer className="app-footer">Cinthia Romina Vota - 2026</footer>
    </div>
  );
}

export default App;
