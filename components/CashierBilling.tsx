'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart, Plus, Minus, CreditCard, CheckCircle, AlertCircle, Search, X, Scan } from 'lucide-react';
import { fetchProducts, sellProducts, ProductItem } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';
import { BarcodeScanner } from '@/components/BarcodeScanner';

interface CartItem extends ProductItem {
  selectedQuantity: number;
}

export const CashierBilling: React.FC = () => {
  const { authData } = useAuth();
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [billAmount, setBillAmount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [scannerCount, setScannerCount] = useState(0);

  const loadProducts = async () => {
    if (!authData) return;

    setIsLoading(true);
    try {
      const response = await fetchProducts({
        email: authData.email,
        auth_token: authData.authToken,
      });

      setProducts(response.products);
      // Initialize cart with all products having 0 quantity
      setCart(response.products.map(product => ({
        ...product,
        selectedQuantity: 0,
      })));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load products');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [authData]);

  const updateQuantity = (productId: number, change: number) => {
    setCart(prevCart => 
      prevCart.map(item => {
        if (item.product_id === productId) {
          const newQuantity = Math.max(0, Math.min(item.available_quantity, item.selectedQuantity + change));
          return { ...item, selectedQuantity: newQuantity };
        }
        return item;
      })
    );
  };

  const getGrandTotal = () => {
    return cart.reduce((total, item) => total + (item.selling_price * item.selectedQuantity), 0);
  };

  const getSelectedItems = () => {
    return cart.filter(item => item.selectedQuantity > 0);
  };

  const handleCheckout = async () => {
    const selectedItems = getSelectedItems();
    
    if (selectedItems.length === 0) {
      toast.error('Please select at least one item to checkout');
      return;
    }

    if (!authData) {
      toast.error('Authentication required');
      return;
    }

    setIsProcessing(true);
    try {
      const sellItems = selectedItems.map(item => ({
        product_id: item.product_id,
        quantity: item.selectedQuantity,
      }));

      const response = await sellProducts({
        email: authData.email,
        auth_token: authData.authToken,
        items: sellItems,
      });

      setBillAmount(response.bill_amount);
      setShowSuccess(true);
      
      // Reset cart and reload products after 3 seconds
      setTimeout(() => {
        setShowSuccess(false);
        loadProducts();
      }, 3000);

    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Checkout failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredCart = cart.filter(item => 
    item.product_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const clearSearch = () => {
    setSearchTerm('');
  };

  const handleBarcodeScanned = (barcode: string) => {
    // Use the barcode as search term to find the product
    const foundProduct = cart.find(item => 
      item.product_name.toLowerCase().includes(barcode.toLowerCase()) ||
      item.product_name.toLowerCase() === barcode.toLowerCase()
    );

    if (foundProduct && foundProduct.available_quantity > foundProduct.selectedQuantity) {
      // Add one quantity to the found product
      updateQuantity(foundProduct.product_id, 1);
      setScannerCount(prev => prev + 1);
      toast.success(`Added ${foundProduct.product_name} to cart`, {
        description: `Scanned item #${scannerCount + 1}`,
      });
    } else if (foundProduct && foundProduct.selectedQuantity >= foundProduct.available_quantity) {
      toast.warning(`${foundProduct.product_name} is out of stock`);
    } else {
      // If no exact match, try partial search and show results
      const partialMatches = cart.filter(item => 
        item.product_name.toLowerCase().includes(barcode.toLowerCase())
      );
      
      if (partialMatches.length > 0) {
        setSearchTerm(barcode);
        toast.info(`Found ${partialMatches.length} matching products. Check search results.`);
      } else {
        toast.error(`No product found for barcode: ${barcode}`);
      }
    }
  };

  if (showSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-4">
        <Card className="w-full max-w-md shadow-2xl border-0 bg-white">
          <CardContent className="text-center p-8">
            <div className="mb-6">
              <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Checkout Successful!</h2>
              <p className="text-gray-600">Transaction completed successfully</p>
            </div>
            
            <div className="bg-green-50 rounded-lg p-4 mb-6">
              <p className="text-sm text-green-700 mb-1">Total Bill Amount</p>
              <p className="text-3xl font-bold text-green-800">₹{billAmount.toLocaleString()}</p>
            </div>
            
            <p className="text-sm text-gray-500">Redirecting to billing screen...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading products...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <ShoppingCart className="w-8 h-8 text-blue-600 mr-3" />
            <h1 className="text-3xl font-bold text-gray-900">Cashier Panel - Shopping Mart</h1>
          </div>
          <p className="text-gray-600">Select products and quantities for billing</p>
        </div>

        {/* Search Section */}
        <Card className="mb-8 shadow-lg border-0 bg-white">
          <CardContent className="p-6">
            <div className="flex space-x-4 max-w-2xl mx-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-12 pr-10 h-12 border-gray-200 focus:border-blue-500 focus:ring-blue-500 text-lg"
                />
                {searchTerm && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                )}
              </div>
              
              {/* Barcode Scanner Button */}
              <Button
                onClick={() => setShowScanner(true)}
                className="h-12 px-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold shadow-lg"
              >
                <Scan className="w-5 h-5 mr-2" />
                Scan Barcode
              </Button>
            </div>
            
            {searchTerm && (
              <p className="text-center mt-3 text-sm text-gray-600">
                Showing {filteredCart.length} of {cart.length} products
                {filteredCart.length === 0 && (
                  <span className="text-amber-600 ml-1">- No products found</span>
                )}
              </p>
            )}
          </CardContent>
        </Card>

        {/* Products Grid */}
        <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${getSelectedItems().length > 0 ? 'mb-32' : 'mb-8'}`}>
          {filteredCart.map((item) => (
            <Card key={item.product_id} className="shadow-lg border-0 bg-white hover:shadow-xl transition-all duration-200">
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-lg font-bold text-gray-900">{item.product_name}</CardTitle>
                <CardDescription className="text-gray-600">
                  Price: ₹{item.selling_price.toLocaleString()}
                </CardDescription>
                <Badge variant="secondary" className="w-fit mx-auto">
                  Stock: {item.available_quantity}
                </Badge>
              </CardHeader>
              
              <CardContent className="text-center space-y-4">
                {/* Quantity Controls */}
                <div className="flex items-center justify-center space-x-4">
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-10 h-10 rounded-full bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                    onClick={() => updateQuantity(item.product_id, -1)}
                    disabled={item.selectedQuantity === 0}
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                  
                  <span className="text-2xl font-bold text-gray-900 w-8 text-center">
                    {item.selectedQuantity}
                  </span>
                  
                  <Button
                    variant="outline"
                    size="icon"
                    className="w-10 h-10 rounded-full bg-blue-600 text-white border-blue-600 hover:bg-blue-700"
                    onClick={() => updateQuantity(item.product_id, 1)}
                    disabled={item.selectedQuantity >= item.available_quantity}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                {/* Total for this item */}
                <div className="bg-gray-50 rounded-lg p-3">
                  <p className="text-sm text-gray-600 mb-1">Total</p>
                  <p className="text-xl font-bold text-gray-900">
                    ₹{(item.selling_price * item.selectedQuantity).toLocaleString()}
                  </p>
                </div>

                {/* Stock warning */}
                {item.selectedQuantity >= item.available_quantity && item.available_quantity > 0 && (
                  <div className="flex items-center justify-center text-amber-600 text-sm">
                    <AlertCircle className="w-4 h-4 mr-1" />
                    Maximum stock reached
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Sticky Checkout Footer - Only visible when items are selected */}
        {getSelectedItems().length > 0 && (
          <div className="fixed bottom-0 left-0 right-0 bg-white border-t-2 border-gray-200 shadow-2xl z-50">
            {/* Cart Summary Bar */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-3">
              <div className="max-w-7xl mx-auto flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <ShoppingCart className="w-5 h-5" />
                    <span className="font-semibold">
                      {getSelectedItems().length} {getSelectedItems().length === 1 ? 'Item' : 'Items'}
                    </span>
                  </div>
                  <div className="text-sm opacity-90">
                    Total: ₹{getGrandTotal().toLocaleString()}
                  </div>
                </div>
                
                <Button
                  onClick={handleCheckout}
                  disabled={isProcessing}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white font-semibold px-6 py-2 h-10"
                >
                  {isProcessing ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Processing...
                    </div>
                  ) : (
                    <div className="flex items-center">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Checkout
                    </div>
                  )}
                </Button>
              </div>
            </div>
            
            {/* Expandable Cart Details */}
            <div className="max-w-7xl mx-auto px-4 py-3">
              <div className="bg-gray-50 rounded-lg p-3">
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">Selected Items:</h3>
                <div className="space-y-1 max-h-32 overflow-y-auto">
                  {getSelectedItems().map((item) => (
                    <div key={item.product_id} className="flex justify-between items-center text-xs">
                      <span className="text-gray-700">
                        {item.product_name} × {item.selectedQuantity}
                      </span>
                      <span className="font-semibold text-gray-900">
                        ₹{(item.selling_price * item.selectedQuantity).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Barcode Scanner Modal */}
        <BarcodeScanner
          isOpen={showScanner}
          onClose={() => setShowScanner(false)}
          onScan={handleBarcodeScanned}
        />
      </div>
    </div>
  );
};