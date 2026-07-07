import { TimeSeriesChart } from './components/TimeSeriesChart/TimeSeriesChart';
import { chartSeries } from './data/sampleSeries';
import './App.css';

function App() {
  return (
    <main className="app">
      <TimeSeriesChart series={chartSeries} />
    </main>
  );
}

export default App;
