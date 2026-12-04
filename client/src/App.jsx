
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'

function Home() {
  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="max-w-xl w-full rounded-2xl bg-white p-10 shadow-lg text-center">

        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-3xl text-white">
          S
        </div>

        <h1 className="text-4xl font-bold text-slate-900">
          SupportSphere
        </h1>

        <p className="mt-3 text-slate-500">
          Customer Support & Helpdesk Platform
        </p>

        <p className="mt-8 text-sm text-slate-600">
          Manage customer requests, track support tickets,
          and deliver better customer experiences.
        </p>

        <a
          href="/login"
          className="mt-8 inline-block rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700"
        >
          Get Started
        </a>

      </div>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
