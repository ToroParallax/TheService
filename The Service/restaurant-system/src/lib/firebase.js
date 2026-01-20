import { initializeApp } from "firebase/app";
import { getFirestore, collection, addDoc, onSnapshot, updateDoc, doc, serverTimestamp, query, orderBy, getDocs } from "firebase/firestore";

// REPLACE WITH YOUR FIREBASE CONFIG
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

// Check if config is valid (placeholder check)
const isConfigured = firebaseConfig.projectId !== "YOUR_PROJECT_ID";

let db;
if (isConfigured) {
    const app = initializeApp(firebaseConfig);
    db = getFirestore(app);
} else {
    console.warn("Firebase not configured. Using Mock Data mode.");
}

export { db, isConfigured };

// --- Services ---

// Mock Data for fallback
const MOCK_PRODUCTS = [
    { id: '1', name: 'Hamburguesa Clásica', price: 12.50, category: 'Principales', description: 'Carne de res, lechuga, tomate, queso.' },
    { id: '2', name: 'Papas Fritas', price: 5.00, category: 'Acompañamientos', description: 'Crujientes y doradas.' },
    { id: '3', name: 'Refresco', price: 2.50, category: 'Bebidas', description: 'Cola, Limón o Naranja.' },
    { id: '4', name: 'Tacos de Pollo', price: 10.00, category: 'Principales', description: '3 tacos con salsa verde.' }
];

let mockOrders = [];
let mockListeners = [];

// Get Products
export const getProducts = async () => {
    if (isConfigured && db) {
        try {
            const q = query(collection(db, "products"));
            const snapshot = await getDocs(q);
            if (!snapshot.empty) {
                return snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
            } else {
                console.log("Firestore connected but empty. Returning mock data for demo.");
                return MOCK_PRODUCTS;
            }
        } catch (e) {
            console.error("Error fetching products:", e);
            return MOCK_PRODUCTS;
        }
    }
    return MOCK_PRODUCTS;
};

// Send Order
export const sendOrder = async (orderData) => {
    const order = {
        ...orderData,
        status: 'pending',
        timestamp: isConfigured ? serverTimestamp() : new Date(),
    };

    if (isConfigured && db) {
        const docRef = await addDoc(collection(db, "orders"), order);
        return docRef.id;
    } else {
        // Mock Logic
        const newOrder = { ...order, id: 'order-' + Date.now(), timestamp: new Date() };
        mockOrders.push(newOrder);
        notifyMockListeners();
        return newOrder.id;
    }
};

// Subscribe to Orders (Kitchen)
export const subscribeToOrders = (callback) => {
    if (isConfigured && db) {
        const q = query(collection(db, "orders"), orderBy("timestamp", "desc"));
        return onSnapshot(q, (snapshot) => {
            const orders = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            callback(orders);
        });
    } else {
        // Mock Logic
        mockListeners.push(callback);
        // Initial call
        callback([...mockOrders].sort((a, b) => b.timestamp - a.timestamp));
        return () => {
            mockListeners = mockListeners.filter(l => l !== callback);
        };
    }
};

// Update Order Status
export const updateOrderStatus = async (orderId, newStatus) => {
    if (isConfigured && db) {
        const orderRef = doc(db, "orders", orderId);
        await updateDoc(orderRef, { status: newStatus });
    } else {
        // Mock Logic
        const order = mockOrders.find(o => o.id === orderId);
        if (order) {
            order.status = newStatus;
            notifyMockListeners();
        }
    }
};

function notifyMockListeners() {
    mockListeners.forEach(cb => cb([...mockOrders].sort((a, b) => b.timestamp - a.timestamp)));
}
