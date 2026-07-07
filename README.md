# Time Series Chart

Интерактивный комбинированный график с 4 time-series последовательностями: **area**, **spline**, **line**, **bar**.

## Стек

- React 19 + TypeScript
- Vite
- Recharts (ComposedChart)

## Быстрый старт

```bash
npm install
npm run dev
```

Откройте `http://localhost:5173`.

## Сборка

```bash
npm run build
npm run preview
```

## Инициализация с 4 последовательностями

Компонент `TimeSeriesChart` принимает массив из 4 серий:

```tsx
import { TimeSeriesChart } from './components/TimeSeriesChart';
import type { ChartSeries } from './types';

const series: ChartSeries[] = [
  {
    id: 'cost',
    name: 'Cost',
    type: 'area',
    color: '#D4B84A',
    fillColor: '#F7E7A3',
    data: [
      { timestamp: Date.UTC(2026, 5, 1), value: 40.2 },
      { timestamp: Date.UTC(2026, 5, 2), value: 44.36 },
    ],
  },
  {
    id: 'cpa',
    name: 'CPA',
    type: 'bar',
    color: '#4A8FD6',
    data: [
      { timestamp: Date.UTC(2026, 5, 1), value: 1.05 },
      { timestamp: Date.UTC(2026, 5, 2), value: 1.23 },
    ],
  },
  {
    id: 'roi',
    name: 'ROI confirmed',
    type: 'spline',
    color: '#5CB85C',
    data: [
      { timestamp: Date.UTC(2026, 5, 1), value: 150.1 },
      { timestamp: Date.UTC(2026, 5, 2), value: 161.47 },
    ],
  },
  {
    id: 'conversions',
    name: 'Conversions',
    type: 'line',
    color: '#8E6CC1',
    data: [
      { timestamp: Date.UTC(2026, 5, 1), value: 30 },
      { timestamp: Date.UTC(2026, 5, 2), value: 36 },
    ],
  },
];

export function App() {
  return <TimeSeriesChart series={series} />;
}
```

Альтернативно можно передать уже объединённые строки:

```tsx
<TimeSeriesChart
  data={[
    {
      timestamp: Date.UTC(2026, 5, 12),
      label: '12.06.2026',
      cost: 44.36,
      cpa: 1.23,
      roi: 161.47,
      conversions: 36,
    },
  ]}
/>
```

## Поведение

- При наведении на график подсвечиваются **все 4 точки** на текущей дате
- Вертикальный crosshair
- Кастомный tooltip с датой и 4 метриками
- Зелёная spline: halo + ромб в центре
- Фиолетовая line: квадратные маркеры
- Жёлтая area: подсветка точки на верхней границе
- Синие bar (CPA): «пилюли» внизу графика

## Структура

```
src/
  components/TimeSeriesChart/   # UI графика
  data/sampleSeries.ts          # демо-данные
  types.ts                      # типы
```

## Демо-данные

5 точек: `10.06.2026` — `14.06.2026` в `src/data/sampleSeries.ts`.
