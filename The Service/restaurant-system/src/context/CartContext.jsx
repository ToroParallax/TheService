import React, { createContext, useContext, useState, useMemo } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
    const [items, setItems] = useState([]);

    const addToCart = (product, quantity, note) => {
        setItems(prev => {
            // Simple check to stack items if same product and same note (optional)
            // For MVP, if note is different, it's a new line item.
            const existing = prev.find(i => i.id === product.id && i.note === note);
            if (existing) {
                return prev.map(i =>
                    (i.id === product.id && i.note === note)
                        ? { ...i, quantity: i.quantity + quantity }
                        : i
                );
            }
            return [...prev, { ...product, quantity, note }];
        });
    };

    const removeFromCart = (index) => {
        setItems(prev => prev.filter((_, i) => i !== index));
    };

    const clearCart = () => setItems([]);

    const total = useMemo(() => items.reduce((sum, i) => sum + (i.price * i.quantity), 0), [items]);
    const count = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

    return (
        <CartContext.Provider value={{ items, addToCart, removeFromCart, clearCart, total, count }}>
            {children}
        </CartContext.Provider>
    );
};
