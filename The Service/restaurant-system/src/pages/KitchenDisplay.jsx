import React, { useEffect, useState } from 'react';
import { subscribeToOrders, updateOrderStatus } from '../lib/firebase';
import { Clock, CheckCircle, Flame, CheckSquare } from 'lucide-react';

export default function KitchenDisplay() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Real-time subscription
        const unsubscribe = subscribeToOrders((data) => {
            setOrders(data);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // Filter out 'delivered' orders to keep the board clean, or show them in a history tab (simplified here)
    const activeOrders = orders.filter(o => o.status !== 'delivered');

    const handleStatusChange = async (id, currentStatus) => {
        let nextStatus = '';
        if (currentStatus === 'pending') nextStatus = 'preparing';
        if (currentStatus === 'preparing') nextStatus = 'ready';
        if (currentStatus === 'ready') nextStatus = 'delivered'; // Removes from board

        if (nextStatus) {
            await updateOrderStatus(id, nextStatus);
        }
    };

    if (loading) return <div className="p-8 text-center">Cargando pedidos...</div>;

    return (
        <div className="max-w-7xl mx-auto p-4">
            <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Comandas de Cocina</h2>
                <span className="bg-gray-100 px-3 py-1 rounded text-sm text-gray-500">
                    {activeOrders.length} Pendientes
                </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {activeOrders.length === 0 ? (
                    <div className="col-span-full text-center py-20 text-gray-400 bg-white rounded-xl border border-dashed">
                        <p>No hay pedidos activos</p>
                    </div>
                ) : (
                    activeOrders.map(order => (
                        <OrderTicket key={order.id} order={order} onAdvance={handleStatusChange} />
                    ))
                )}
            </div>
        </div>
    );
}

function OrderTicket({ order, onAdvance }) {
    // Color coding based on status
    const statusColors = {
        pending: 'border-l-4 border-l-red-500 bg-white',
        preparing: 'border-l-4 border-l-orange-500 bg-orange-50',
        ready: 'border-l-4 border-l-green-500 bg-green-50',
    };

    const statusLabels = {
        pending: 'Pendiente',
        preparing: 'En Preparación',
        ready: 'Listo para Servir',
    };

    const getElapsedTime = (timestamp) => {
        if (!timestamp) return 'Justo ahora';
        // Handle Firestore Timestamp or JS Date
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        const diff = Math.floor((new Date() - date) / 60000);
        return diff < 1 ? 'Hace un momento' : `${diff} min`;
    };

    return (
        <div className={`shadow-sm rounded-lg p-4 flex flex-col justify-between ${statusColors[order.status] || 'bg-white'}`}>
            <div>
                <div className="flex justify-between items-start mb-3 border-b pb-2 border-black/5">
                    <div>
                        <span className="text-2xl font-bold block">Mesa {order.tableNumber}</span>
                        <span className="text-xs text-gray-500 font-mono">#{order.id.slice(-4)}</span>
                    </div>
                    <div className="text-right">
                        <span className="block text-sm font-semibold text-gray-700">{statusLabels[order.status]}</span>
                        <span className="text-xs text-gray-500 flex items-center justify-end gap-1">
                            <Clock size={12} /> {getElapsedTime(order.timestamp)}
                        </span>
                    </div>
                </div>

                <ul className="space-y-3 mb-4">
                    {order.items.map((item, idx) => (
                        <li key={idx} className="text-sm">
                            <div className="flex gap-2">
                                <span className="font-bold bg-white px-2 rounded border border-gray-200 h-fit">{item.quantity}</span>
                                <div className="flex-1">
                                    <span className="text-gray-900 font-medium">{item.name}</span>
                                    {item.note && (
                                        <div className="text-red-600 text-xs mt-0.5 bg-red-50 px-1 rounded inline-block">
                                            ⚠️ {item.note}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="pt-3 border-t border-black/5">
                <button
                    onClick={() => onAdvance(order.id, order.status)}
                    className={`w-full py-2 rounded-lg font-bold shadow-sm transition-colors flex items-center justify-center gap-2 ${order.status === 'pending' ? 'bg-orange-600 text-white hover:bg-orange-700' :
                            order.status === 'preparing' ? 'bg-green-600 text-white hover:bg-green-700' :
                                'bg-gray-800 text-white hover:bg-gray-900'
                        }`}
                >
                    {order.status === 'pending' && <><Flame size={18} /> Empezar</>}
                    {order.status === 'preparing' && <><CheckCircle size={18} /> Marcar Listo</>}
                    {order.status === 'ready' && <><CheckSquare size={18} /> Entregado</>}
                </button>
            </div>
        </div>
    );
}
