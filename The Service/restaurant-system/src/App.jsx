import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import ClientMenu from './pages/ClientMenu';
import KitchenDisplay from './pages/KitchenDisplay';
import { ShoppingCart, ChefHat } from 'lucide-react';
import { CartProvider } from './context/CartContext';

function App() {
    return (
        <CartProvider>
            <Router>
                <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
                    {/* Simple Nav for MVP navigation between views */}
                    <nav className="bg-white shadow-sm p-4 sticky top-0 z-50">
                        <div className="max-w-7xl mx-auto flex justify-between items-center">
                            <h1 className="text-xl font-bold text-orange-600 flex items-center gap-2">
                                <span className="text-2xl">🍔</span> RestoApp
                            </h1>
                            <div className="flex gap-4">
                                <Link to="/" className="flex items-center gap-2 text-gray-600 hover:text-orange-600">
                                    <ShoppingCart size={20} />
                                    <span className="hidden sm:inline">Menú Cliente</span>
                                </Link>
                                <Link to="/kitchen" className="flex items-center gap-2 text-gray-600 hover:text-orange-600">
                                    <ChefHat size={20} />
                                    <span className="hidden sm:inline">Cocina</span>
                                </Link>
                            </div>
                        </div>
                    </nav>

                    <div className="flex-1">
                        <Routes>
                            <Route path="/" element={<ClientMenu />} />
                            <Route path="/kitchen" element={<KitchenDisplay />} />
                        </Routes>
                    </div>
                </div>
            </Router>
        </CartProvider>
    );
}

export default App;
