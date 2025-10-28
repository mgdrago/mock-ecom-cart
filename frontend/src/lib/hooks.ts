
import {
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from '@tanstack/react-query';
import { api, type Product, type CartResponse, type CheckoutReceipt, type OrderSummary } from './api';
import { useUIStore } from '@/store/uiStore';
import { calcCartSubtotal, mergeCartItems } from './logic';

export const PRODUCTS_QUERY_KEY = ['products'];
export const CART_QUERY_KEY = ['cart'];
export const ORDERS_QUERY_KEY = ['orders'];

export const useProductsQuery = (): UseQueryResult<Product[]> =>
  useQuery({
    queryKey: PRODUCTS_QUERY_KEY,
    queryFn: ({ signal }) => api.getProducts(signal),
  });

export const useCartQuery = (): UseQueryResult<CartResponse> =>
  useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: ({ signal }) => api.getCart(signal),
  });

export const useOrdersQuery = (): UseQueryResult<OrderSummary[]> =>
  useQuery({
    queryKey: ORDERS_QUERY_KEY,
    queryFn: ({ signal }) => api.getOrders(signal),
  });

type CartVariables = {
  productId: string;
  qty: number;
};

export const useCartMutation = (): UseMutationResult<unknown, Error, CartVariables> => {
  const queryClient = useQueryClient();
  const showToast = useUIStore((state) => state.showToast);

  return useMutation({
    mutationFn: (variables) => api.addToCart(variables),
    onMutate: async ({ productId, qty }) => {
      await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY });
      const previousCart = queryClient.getQueryData<CartResponse>(CART_QUERY_KEY);
      const products = queryClient.getQueryData<Product[]>(PRODUCTS_QUERY_KEY);

      const product = products?.find((item) => item.id === productId);
      if (product) {
        const optimisticCart = mergeCartItems(previousCart ?? null, product, qty);
        queryClient.setQueryData<CartResponse>(CART_QUERY_KEY, optimisticCart);
      }

      return { previousCart };
    },
    onError: (error, _variables, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(CART_QUERY_KEY, context.previousCart);
      }
      showToast({
        title: 'Unable to update cart',
        description: error.message,
        variant: 'error',
      });
    },
    onSuccess: (_data, variables) => {
      showToast({
        title: 'Cart updated',
        description: `Updated quantity for your selection.`,
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
};

export const useRemoveFromCart = (): UseMutationResult<void, Error, string> => {
  const queryClient = useQueryClient();
  const showToast = useUIStore((state) => state.showToast);

  return useMutation({
    mutationFn: (productId) => api.removeFromCart(productId),
    onMutate: async (productId) => {
      await queryClient.cancelQueries({ queryKey: CART_QUERY_KEY });
      const previousCart = queryClient.getQueryData<CartResponse>(CART_QUERY_KEY);

      if (previousCart) {
        const updatedItems = previousCart.items.filter((item) => item.product.id !== productId);
        queryClient.setQueryData<CartResponse>(CART_QUERY_KEY, {
          items: updatedItems,
          subtotal: calcCartSubtotal(updatedItems),
        });
      }

      return { previousCart };
    },
    onError: (error, _variables, context) => {
      if (context?.previousCart) {
        queryClient.setQueryData(CART_QUERY_KEY, context.previousCart);
      }
      showToast({
        title: 'Unable to remove item',
        description: error.message,
        variant: 'error',
      });
    },
    onSuccess: () => {
      showToast({
        title: 'Item removed',
        variant: 'success',
      });
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
    },
  });
};

type CheckoutVariables = {
  cartItems: { productId: string; qty: number }[];
  customer: { name: string; email: string };
};

export const useCheckout = (): UseMutationResult<CheckoutReceipt, Error, CheckoutVariables> => {
  const queryClient = useQueryClient();
  const showToast = useUIStore((state) => state.showToast);

  return useMutation({
    mutationFn: (variables) => api.checkout(variables),
    onError: (error) => {
      showToast({
        title: 'Checkout failed',
        description: error.message,
        variant: 'error',
      });
    },
    onSuccess: (receipt) => {
      showToast({
        title: 'Order placed',
        description: `Order ${receipt.orderId} confirmed`,
        variant: 'success',
      });
      queryClient.setQueryData<CartResponse>(CART_QUERY_KEY, { items: [], subtotal: 0 });
      queryClient.invalidateQueries({ queryKey: PRODUCTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ORDERS_QUERY_KEY });
    },
  });
};
