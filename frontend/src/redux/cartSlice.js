import { createSlice } from '@reduxjs/toolkit';

const initialState = {
    cartItems: localStorage.getItem('cartItems') ? JSON.parse(localStorage.getItem('cartItems')) : [],
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addToCart: (state, action) => {
            const newItem = action.payload;
            const addedQty = Number(newItem.qty) || 1;
            const existItemIndex = state.cartItems.findIndex((x) => x.productId === newItem.productId);

            if (existItemIndex !== -1) {
                if (newItem.isDirectQty) {
                    state.cartItems[existItemIndex].qty = addedQty;
                } else {
                    state.cartItems[existItemIndex].qty = (Number(state.cartItems[existItemIndex].qty) || 0) + addedQty;
                }
                if (newItem.imageUrl) state.cartItems[existItemIndex].imageUrl = newItem.imageUrl;
                if (newItem.price) state.cartItems[existItemIndex].price = newItem.price;
                if (newItem.name) state.cartItems[existItemIndex].name = newItem.name;
            } else {
                state.cartItems.push({
                    ...newItem,
                    qty: addedQty
                });
            }
            localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        },
        removeFromCart: (state, action) => {
            state.cartItems = state.cartItems.filter((x) => x.productId !== action.payload);
            localStorage.setItem('cartItems', JSON.stringify(state.cartItems));
        },
        clearCart: (state) => {
            state.cartItems = [];
            localStorage.removeItem('cartItems');
        }
    },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;