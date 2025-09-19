// src/context/CartContext.tsx
import React, { createContext, useContext, useState, ReactNode } from "react";
import { Product } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

export interface CartItem extends Product {
	quantity: number;
}

interface CartContextType {
	cart: CartItem[];
	addToCart: (product: Product) => void;
	removeFromCart: (id: number) => void;
	clearCart: () => void;
	itemCount: number;
	getTotal: () => number;
	incrementQuantity: (id: number) => void;
	decrementQuantity: (id: number) => void;
	setQuantity: (id: number, quantity: number) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
	const [cart, setCart] = useState<CartItem[]>([]);
	const { toast } = useToast();

	const addToCart = (product: Product) => {
		setCart((prev) => {
			const found = prev.find((i) => i.id === product.id);
			if (found) {
				toast({
					title: "Quantity Updated",
					description: `${product.name} quantity increased to ${found.quantity + 1}`,
				});
				return prev.map((i) =>
					i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
				);
			}
			toast({
				title: "Added to Cart",
				description: `${product.name} has been added to your cart`,
			});
			return [...prev, { ...product, quantity: 1 }];
		});
	};

	const removeFromCart = (id: number) => {
		setCart((prev) => {
			const item = prev.find((i) => i.id === id);
			if (item) {
				toast({
					title: "Removed from Cart",
					description: `${item.name} has been removed from your cart`,
				});
			}
			return prev.filter((i) => i.id !== id);
		});
	};

	const clearCart = () => {
		toast({
			title: "Cart Cleared",
			description: "All items have been removed from your cart",
		});
		setCart([]);
	};

	const incrementQuantity = (id: number) => {
		setCart((prev) => {
			const target = prev.find((i) => i.id === id);
			if (target) {
				toast({
					title: "Quantity Updated",
					description: `${target.name} quantity increased to ${target.quantity + 1}`,
				});
			}
			return prev.map((item) =>
				item.id === id ? { ...item, quantity: item.quantity + 1 } : item
			);
		});
	};

	const decrementQuantity = (id: number) => {
		setCart((prev) => {
			const target = prev.find((i) => i.id === id);
			if (!target) return prev;
			if (target.quantity <= 1) {
				toast({
					title: "Removed from Cart",
					description: `${target.name} has been removed from your cart`,
				});
				return prev.filter((i) => i.id !== id);
			}
			toast({
				title: "Quantity Updated",
				description: `${target.name} quantity decreased to ${target.quantity - 1}`,
			});
			return prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity - 1 } : i));
		});
	};

	const setQuantity = (id: number, quantity: number) => {
		const safeQty = Number.isFinite(quantity) ? Math.max(0, Math.floor(quantity)) : 0;
		setCart((prev) => {
			const target = prev.find((i) => i.id === id);
			if (safeQty <= 0) {
				if (target) {
					toast({
						title: "Removed from Cart",
						description: `${target.name} has been removed from your cart`,
					});
				}
				return prev.filter((i) => i.id !== id);
			}
			if (target && target.quantity !== safeQty) {
				toast({
					title: "Quantity Updated",
					description: `${target.name} quantity set to ${safeQty}`,
				});
			}
			return prev.map((i) => (i.id === id ? { ...i, quantity: safeQty } : i));
		});
	};

	const itemCount = cart.reduce((s, i) => s + i.quantity, 0);

	const getTotal = () =>
		cart.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);

	return (
		<CartContext.Provider
			value={{
				cart,
				addToCart,
				removeFromCart,
				clearCart,
				itemCount,
				getTotal,
				incrementQuantity,
				decrementQuantity,
				setQuantity,
			}}
		>
			{children}
		</CartContext.Provider>
	);
};

export const useCart = () => {
	const ctx = useContext(CartContext);
	if (!ctx) throw new Error("useCart must be used inside CartProvider");
	return ctx;
};
