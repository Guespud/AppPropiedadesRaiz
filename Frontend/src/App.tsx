import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Home from './pages/Home'
import { PropertiesProvider } from './context/PropertiesContext'
import Dashboard from './components/Dashboard/DashBoard'
import PropertyDetail from './pages/PropertyDetail'
import { Prueba } from './pages/Prueba'
import { ROUTES } from './constants/routes'
import { CreateProperty } from './pages/CreateProperty'
import PropertyEdit from './pages/PropertyEdit'


export default function App() {
  return (
    <BrowserRouter>
      <PropertiesProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <main className="pt-16">
            <Routes>
              <Route path="/" element={<Dashboard />}>
                <Route index element={<Home />} />
                <Route path={ROUTES.home} element={<Prueba />} />
                <Route path={ROUTES.properties} element={<Home />} />
                <Route path={ROUTES.properties_id} element={<PropertyDetail />} />
                <Route path={ROUTES.create_properties} element={<CreateProperty />} />
                <Route path={ROUTES.properties_edit} element={<PropertyEdit />} />
              </Route>
            </Routes>
          </main>
        </div>
      </PropertiesProvider>
    </BrowserRouter>
  )
}
