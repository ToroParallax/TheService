import React, { useEffect, useState } from 'react';
import { getProducts, sendOrder } from '../lib/firebase';
import { useCart } from '../context/CartContext';
import { Plus, Minus, ShoppingBag, X } from 'lucide-react';

export default function ClientMenu() {
    const [products, setProducts] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState('Todos');
    const [isCartOpen, setIsCartOpen] = useState(false);

    useEffect(() => {
        getProducts().then(setProducts); // Fetches Mock or Real data
    }, []);

    const categories = ['Todos', ...new Set(products.map(p => p.category))];

    const filteredProducts = selectedCategory === 'Todos'
        ? products
        : products.filter(p => p.category === selectedCategory);

    const { items, total, count } = useCart();

    return (
        <div className="max-w-4xl mx-auto p-4 pb-24">

            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
                {categories.map(cat => (
                    <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-colors ${selectedCategory === cat
                                ? 'bg-orange-600 text-white shadow-md'
                                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        {cat}
                    </button>
                ))}
            </div>

            {/* Product Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                {filteredProducts.map(product => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>

            {/* Floating Cart Button */}
            {count > 0 && (
                <button
                    onClick={() => setIsCartOpen(true)}
                    className="fixed bottom-6 right-6 bg-orange-600 text-white p-4 rounded-full shadow-xl hover:bg-orange-700 transition-all flex items-center gap-2 z-40"
                >
                    <ShoppingBag />
                    <span className="font-bold">{count}</span>
                </button>
            )}

            {/* Cart Drawer/Modal */}
            {isCartOpen && <CartDrawer onClose={() => setIsCartOpen(false)} />}
        </div>
    );
}

function ProductCard({ product }) {
    const { addToCart } = useCart();
    const [qty, setQty] = useState(1);
    const [note, setNote] = useState('');
    const [isExpanding, setIsExpanding] = useState(false);

    const handleAdd = () => {
        addToCart(product, qty, note);
        setQty(1);
        setNote('');
        setIsExpanding(false);
        // Visual feedback could be added here
    };

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 transition-all hover:shadow-md">
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="font-bold text-lg text-gray-800">{product.name}</h3>
                    <p className="text-gray-500 text-sm mt-1">{product.description}</p>
                    <p className="font-semibold text-orange-600 mt-2">${product.price.toFixed(2)}</p>
                </div>
                {/* Placeholder for image if needed */}
            </div>

            {isExpanding ? (
                <div className="mt-4 bg-gray-50 p-3 rounded-lg animate-in fade-in slide-in-from-top-2">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-medium">Cantidad:</span>
                        <div className="flex items-center gap-3 bg-white px-2 py-1 rounded border">
                            <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-1 text-gray-500 hover:text-orange-600">
                                <Minus size={16} />
                            </button>
                            <span className="font-medium w-4 text-center">{qty}</span>
                            <button onClick={() => setQty(qty + 1)} className="p-1 text-gray-500 hover:text-orange-600">
                                <Plus size={16} />
                            </button>
                        </div>
                    </div>
                    <textarea
                        placeholder="Notas (ej: Sin cebolla)"
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        className="w-full text-sm p-2 border rounded mb-3 focus:outline-none focus:ring-1 focus:ring-orange-500"
                        rows={2}
                    />
                    <div className="flex gap-2">
                        <button onClick={() => setIsExpanding(false)} className="flex-1 py-2 text-sm text-gray-500 border rounded hover:bg-gray-100">Cancelar</button>
                        <button onClick={handleAdd} className="flex-1 py-2 text-sm bg-orange-600 text-white rounded font-medium hover:bg-orange-700">Agregar al Pedido</button>
                    </div>
                </div>
            ) : (
                <button
                    onClick={() => setIsExpanding(true)}
                    className="w-full mt-4 py-2 text-sm font-medium text-orange-600 bg-orange-50 rounded-lg hover:bg-orange-100 transition-colors"
                >
                    Agregar
                </button>
            )}
        </div>
    );
}

function CartDrawer({ onClose }) {
    const { items, removeFromCart, total, clearCart } = useCart();
    const [table, setTable] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!table.trim()) return;
        setIsSubmitting(true);
        try {
            const orderId = await sendOrder({
                tableNumber: table,
                items,
                total
            });
            setSuccess(true);
            clearCart();
            setTimeout(() => {
                onClose();
                setSuccess(false); // reset for potential re-open though unmounted
            }, 3000);
        } catch (err) {
            alert("Error al enviar pedido");
            setIsSubmitting(false);
        }
    };

    if (success) {
        return (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center animate-in zoom-in-95">
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShoppingBag size={32} />
                    </div>
                    <h2 className="text-2xl font-bold mb-2">¡Pedido Enviado!</h2>
                    <p className="text-gray-600">La cocina ha recibido tu orden para la mesa {table}.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex justify-end items-end sm:items-stretch">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white w-full sm:w-96 h-[85vh] sm:h-full rounded-t-2xl sm:rounded-none shadow-2xl flex flex-col animate-in slide-in-from-bottom sm:slide-in-from-right">
                <div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-2xl sm:rounded-none">
                    <h2 className="font-bold text-lg">Tu Pedido</h2>
                    <button onClick={onClose} className="p-2 hover:bg-black/5 rounded-full"><X size={20} /></button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {items.length === 0 ? (
                        <div className="text-center text-gray-400 py-10">
                            <p>Tu carrito está vacío</p>
                        </div>
                    ) : (
                        items.map((item, i) => (
                            <div key={i} className="flex justify-between items-start border-b pb-4 last:border-0">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="font-bold text-gray-800">{item.quantity}x</span>
                                        <span className="text-gray-700">{item.name}</span>
                                    </div>
                                    {item.note && <p className="text-xs text-orange-600 italic mt-1 ml-6">"{item.note}"</p>}
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                                    <button onClick={() => removeFromCart(i)} className="text-xs text-red-500 underline mt-1">Eliminar</button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="p-4 border-t bg-gray-50">
                    <div className="flex justify-between mb-4">
                        <span className="text-lg font-bold">Total</span>
                        <span className="text-lg font-bold text-orange-600">${total.toFixed(2)}</span>
                    </div>

                    {items.length > 0 && (
                        <form onSubmit={handleSubmit} className="space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Número de Mesa *</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ej: 4"
                                    className="w-full p-2 border rounded-lg active:ring-orange-500 focus:ring-orange-500"
                                    value={table}
                                    onChange={e => setTable(e.target.value)}
                                />
                            </div>
                            <button
                                disabled={isSubmitting}
                                className="w-full py-3 bg-gray-900 text-white font-bold rounded-lg hover:bg-gray-800 disabled:opacity-50"
                            >
                                {isSubmitting ? 'Enviando...' : 'Confirmar Pedido'}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
