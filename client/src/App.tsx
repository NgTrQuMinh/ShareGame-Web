import { Route, Routes } from 'react-router-dom';

function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <main className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-6 text-center text-slate-100">
            <p className="text-sm font-semibold tracking-widest text-orange-400 uppercase">
              ShareGameWeb
            </p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
              Cổng chia sẻ game PC hợp pháp
            </h1>
            <p className="mt-3 max-w-xl text-slate-400">
              Khung giao diện đang được hoàn thiện.
            </p>
          </main>
        }
      />
    </Routes>
  );
}

export default App;
