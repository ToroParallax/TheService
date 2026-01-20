// Run this script in a browser console where the app is running (if you want to seed quickly)
// OR import it in App.jsx temporarily.
// For this MVP delivery, I'll provide it as a separate utility file they can import.

import { db } from './firebase';
import { collection, addDoc } from 'firebase/firestore';

const INITIAL_MENU = [
    { name: 'Hamburguesa Doble', price: 15.00, category: 'Hamburguesas', description: 'Doble carne, queso cheddar, bacon.' },
    { name: 'Hamburguesa Pollo', price: 12.00, category: 'Hamburguesas', description: 'Pollo crujiente, lechuga, mayonesa.' },
    { name: 'Papas Fritas', price: 5.00, category: 'Acompañamientos', description: 'Porción grande.' },
    { name: 'Aros de Cebolla', price: 6.00, category: 'Acompañamientos', description: 'Con salsa BBQ.' },
    { name: 'Coca Cola', price: 2.50, category: 'Bebidas', description: 'Lata 355ml.' },
    { name: 'Cerveza', price: 4.00, category: 'Bebidas', description: 'Importada.' },
    { name: 'Tacos Al Pastor', price: 10.00, category: 'Tacos', description: 'Orden de 3 con piña.' },
    { name: 'Tacos Asada', price: 11.00, category: 'Tacos', description: 'Orden de 3 con aguacate.' },
];

export const seedDatabase = async () => {
    if (!db) {
        console.error("Firebase not initialized.");
        return;
    }
    for (const p of INITIAL_MENU) {
        try {
            await addDoc(collection(db, "products"), p);
            console.log("Added:", p.name);
        } catch (e) {
            console.error("Error adding product:", e);
        }
    }
    console.log("Database seeded!");
};
