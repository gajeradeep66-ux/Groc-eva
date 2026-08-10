import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import About from './pages/About'
import ReturnPolicy from './pages/ReturnPolicy'
import Disclaimer from './pages/Disclaimer'
import Shop from './pages/Shop'
import Login from './pages/Login'
import Checkout from './pages/Checkout'
import Cart from './pages/Cart'
import Profile from './pages/Profile'
import Register from './pages/Register'
import OrderSuccess from './pages/OrderSuccess'
import ProductDetail from './pages/ProductDetail'
import AdminDashboard from './admin/AdminDashboard'
import AddProduct from './admin/AddProduct'
import AdminProducts from './admin/AdminProducts'
import EditProduct from './admin/EditProduct'
import AdminOrders from './admin/AdminOrder'
import AdminUsers from './admin/AdminUsers'

const App = () => {
  return (
    <Router>
      <div className="bg-[#09090b] text-[#fafafa] min-h-screen overflow-x-hidden flex flex-col">
        <Navbar />
        <div className="min-h-[85vh] py-10 px-5 max-w-350 mx-auto w-full animate-fadeIn">
          <Routes>
            <Route path='/' element={<Home />} />
            <Route path='/login' element={<Login />} />
            <Route path='/product/:id' element={<ProductDetail />} />
            <Route path='/shop' element={<Shop />} />
            <Route path="/about" element={<About />} />
            <Route path="/return" element={<ReturnPolicy />} />
            <Route path="/disclaimer" element={<Disclaimer />} />
            <Route path='/cart' element={<Cart />} />
            <Route path='/checkout' element={<Checkout />} />
            <Route path='/profile' element={<Profile />} />
            <Route path='/ordersuccess' element={<OrderSuccess />} />
            <Route path='/register' element={<Register />} />
            <Route path='/admin' element={<AdminDashboard />} />
            <Route path="/admin/add-product" element={<AddProduct />} />
            <Route path="/admin/products" element={<AdminProducts />} />
            <Route path="/admin/edit-product/:id" element={<EditProduct />} />
            <Route path="/admin/orders" element={<AdminOrders />} />
            <Route path="/admin/users" element={<AdminUsers />} />
          </Routes>
        </div>
        <Footer />
      </div>
    </Router>
  )
}

export default App
