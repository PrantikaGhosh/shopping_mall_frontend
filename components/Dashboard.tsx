'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  ShoppingBag, 
  Package, 
  UserPlus, 
  BarChart3, 
  TrendingUp, 
  AlertCircle, 
  LogOut,
  Plus,
  Minus,
  RefreshCw,
  Eye,
  CreditCard,
  Store
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { 
  addProduct, 
  fetchProducts, 
  refillStock, 
  addUser, 
  getRefillSuggestions,
  getAssociationRules,
  getTransactionDateRange,
  viewTransactions,
  getSalesRevenue, 
  getPurchaseCost,
  getGrossProfit,
  ProductItem,
  RefillItem,
  AssociationItem,
  TransactionGroup,
  DataPoint
} from '@/lib/api';
import { toast } from 'sonner';
import { CashierBilling } from '@/components/CashierBilling';
import { LineChart as RechartsLineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export const Dashboard: React.FC = () => {
  const { authData, logout } = useAuth();
  
  // For cashier role, show billing interface
  if (authData?.role === 'cashier') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-600 p-2 rounded-lg">
                  <Store className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900">Jeet Mart</h1>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">{authData.email}</p>
                  <Badge variant="secondary" className="text-xs">
                    {authData.role}
                  </Badge>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  className="text-red-600 border-red-200 hover:bg-red-50"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Cashier Billing Interface */}
        <CashierBilling />
      </div>
    );
  }

  // Admin Dashboard - All existing functionality preserved
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  
  // Loading states for different operations
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [isRefilling, setIsRefilling] = useState(false);
  const [isAddingUser, setIsAddingUser] = useState(false);
  const [isGettingRefillSuggestions, setIsGettingRefillSuggestions] = useState(false);
  const [isGettingAssociationRules, setIsGettingAssociationRules] = useState(false);
  
  // Add Product Form
  const [newProduct, setNewProduct] = useState({
    name: '',
    quantity: '',
    costPrice: '',
    sellingPrice: ''
  });

  // Refill Form
  const [refillData, setRefillData] = useState({
    productId: '',
    quantity: ''
  });

  // Add User Form
  const [newUser, setNewUser] = useState({
    name: '',
    email: '',
    role: ''
  });

  // Refill Suggestions
  const [threshold, setThreshold] = useState('');
  const [refillSuggestions, setRefillSuggestions] = useState<RefillItem[]>([]);
  const [showRefillDialog, setShowRefillDialog] = useState(false);

  // Association Rules
  const [associationData, setAssociationData] = useState({
    startDate: '',
    endDate: '',
    productId: '',
    confidence: ''
  });
  const [associationResults, setAssociationResults] = useState<AssociationItem[]>([]);
  const [showAssociationDialog, setShowAssociationDialog] = useState(false);
  const [dateRange, setDateRange] = useState({ start_date: '', end_date: '' });

  // View Transactions
  const [transactionData, setTransactionData] = useState({
    startDate: '',
    endDate: ''
  });
  const [transactions, setTransactions] = useState<TransactionGroup[]>([]);
  const [showTransactionsDialog, setShowTransactionsDialog] = useState(false);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(false);

  // Sales Revenue Graph
  const [salesRevenueData, setSalesRevenueData] = useState({
    startDate: '',
    endDate: ''
  });
  const [salesGraphData, setSalesGraphData] = useState<DataPoint[]>([]);
  const [showSalesGraphDialog, setShowSalesGraphDialog] = useState(false);
  const [isLoadingSalesGraph, setIsLoadingSalesGraph] = useState(false);

  // Purchase Cost Graph
  const [purchaseCostData, setPurchaseCostData] = useState<DataPoint[]>([]);
  const [showPurchaseCostDialog, setShowPurchaseCostDialog] = useState(false);
  const [isLoadingPurchaseCost, setIsLoadingPurchaseCost] = useState(false);

  // Gross Profit Graph
  const [grossProfitData, setGrossProfitData] = useState({
    startDate: '',
    endDate: ''
  });
  const [grossProfitGraphData, setGrossProfitGraphData] = useState<DataPoint[]>([]);
  const [showGrossProfitDialog, setShowGrossProfitDialog] = useState(false);
  const [isLoadingGrossProfit, setIsLoadingGrossProfit] = useState(false);

  const loadProducts = async () => {
    if (!authData) return;

    setIsLoading(true);
    try {
      const response = await fetchProducts({
        email: authData.email,
        auth_token: authData.authToken,
      });
      setProducts(response.products);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load products');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [authData]);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authData) return;

    if (!newProduct.name || !newProduct.quantity || !newProduct.costPrice || !newProduct.sellingPrice) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsAddingProduct(true);
    try {
      await addProduct({
        email: authData.email,
        auth_token: authData.authToken,
        product_name: newProduct.name,
        quantity: parseInt(newProduct.quantity),
        cost_price: parseFloat(newProduct.costPrice),
        selling_price: parseFloat(newProduct.sellingPrice),
      });

      toast.success('Product added successfully');
      setNewProduct({ name: '', quantity: '', costPrice: '', sellingPrice: '' });
      loadProducts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add product');
    } finally {
      setIsAddingProduct(false);
    }
  };

  const handleRefill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authData) return;

    if (!refillData.productId || !refillData.quantity) {
      toast.error('Please select a product and enter quantity');
      return;
    }

    setIsRefilling(true);
    try {
      await refillStock({
        email: authData.email,
        auth_token: authData.authToken,
        product_id: parseInt(refillData.productId),
        refill_quantity: parseInt(refillData.quantity),
      });

      toast.success('Stock refilled successfully');
      setRefillData({ productId: '', quantity: '' });
      loadProducts();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to refill stock');
    } finally {
      setIsRefilling(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authData) return;

    if (!newUser.name || !newUser.email || !newUser.role) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsAddingUser(true);
    try {
      await addUser({
        email: authData.email,
        auth_token: authData.authToken,
        name: newUser.name,
        new_email: newUser.email,
        role: newUser.role,
      });

      toast.success('User added successfully');
      setNewUser({ name: '', email: '', role: '' });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add user');
    } finally {
      setIsAddingUser(false);
    }
  };

  const handleGetRefillSuggestions = async () => {
    if (!authData || !threshold) {
      toast.error('Please enter a threshold value');
      return;
    }

    setIsGettingRefillSuggestions(true);
    try {
      const response = await getRefillSuggestions({
        email: authData.email,
        auth_token: authData.authToken,
        threshold: parseInt(threshold),
      });

      setRefillSuggestions(response.suggestions);
      setShowRefillDialog(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to get refill suggestions');
    } finally {
      setIsGettingRefillSuggestions(false);
    }
  };

  const loadDateRange = async () => {
    if (!authData) return;

    try {
      const response = await getTransactionDateRange({
        email: authData.email,
        auth_token: authData.authToken,
      });
      setDateRange(response);
      setAssociationData(prev => ({
        ...prev,
        startDate: response.start_date,
        endDate: response.end_date
      }));
      setTransactionData({
        startDate: response.start_date,
        endDate: response.end_date
      });
      setSalesRevenueData({
        startDate: response.start_date,
        endDate: response.end_date
      });
      setGrossProfitData(prev => ({
        ...prev,
        startDate: response.start_date,
        endDate: response.end_date
      }));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to load date range');
    }
  };

  const handleGetAssociationRules = async () => {
    if (!authData || !associationData.startDate || !associationData.endDate || !associationData.productId || !associationData.confidence) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsGettingAssociationRules(true);
    try {
      const response = await getAssociationRules({
        email: authData.email,
        auth_token: authData.authToken,
        start_date: associationData.startDate,
        end_date: associationData.endDate,
        product_id: parseInt(associationData.productId),
        confidence: parseFloat(associationData.confidence),
      });

      setAssociationResults(response.recommendations);
      setShowAssociationDialog(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to get association rules');
    } finally {
      setIsGettingAssociationRules(false);
    }
  };

  const handleViewTransactions = async () => {
    if (!authData || !transactionData.startDate || !transactionData.endDate) {
      toast.error('Please select date range');
      return;
    }

    setIsLoadingTransactions(true);
    try {
      const response = await viewTransactions({
        email: authData.email,
        auth_token: authData.authToken,
        start_date: transactionData.startDate,
        end_date: transactionData.endDate,
      });

      setTransactions(response.transactions);
      setShowTransactionsDialog(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch transactions');
    } finally {
      setIsLoadingTransactions(false);
    }
  };

  const handleSalesRevenue = async () => {
    if (!authData || !salesRevenueData.startDate || !salesRevenueData.endDate) {
      toast.error('Please select date range');
      return;
    }

    setIsLoadingSalesGraph(true);
    try {
      const response = await getSalesRevenue({
        email: authData.email,
        auth_token: authData.authToken,
        start_date: salesRevenueData.startDate,
        end_date: salesRevenueData.endDate,
      });

      setSalesGraphData(response.data);
      setShowSalesGraphDialog(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch sales revenue data');
    } finally {
      setIsLoadingSalesGraph(false);
    }
  };

  const handlePurchaseCost = async () => {
    if (!authData || !salesRevenueData.startDate || !salesRevenueData.endDate) {
      toast.error('Please select date range');
      return;
    }

    setIsLoadingPurchaseCost(true);
    try {
      const response = await getPurchaseCost({
        email: authData.email,
        auth_token: authData.authToken,
        start_date: salesRevenueData.startDate,
        end_date: salesRevenueData.endDate,
      });

      setPurchaseCostData(response.data);
      setShowPurchaseCostDialog(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch purchase cost data');
    } finally {
      setIsLoadingPurchaseCost(false);
    }
  };

  const handleGetGrossProfit = async () => {
    if (!authData || !grossProfitData.startDate || !grossProfitData.endDate) {
      toast.error('Please select date range');
      return;
    }

    setIsLoadingGrossProfit(true);
    try {
      const response = await getGrossProfit({
        email: authData.email,
        auth_token: authData.authToken,
        start_date: grossProfitData.startDate,
        end_date: grossProfitData.endDate,
      });

      setGrossProfitGraphData(response.data);
      setShowGrossProfitDialog(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to fetch gross profit data');
    } finally {
      setIsLoadingGrossProfit(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-600 p-2 rounded-lg">
                <ShoppingBag className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">Jeet Mart</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-900">{authData?.email}</p>
                <Badge variant="secondary" className="text-xs">
                  {authData?.role}
                </Badge>
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={logout}
                className="text-red-600 border-red-200 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Welcome back, {authData?.email?.split('@')[0]}!</h2>
          <p className="text-gray-600">Manage your shopping mall efficiently</p>
        </div>

        <Tabs defaultValue="inventory" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-1/2">
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="inventory">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Add Product */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Package className="w-5 h-5 mr-2" />
                    Add New Product
                  </CardTitle>
                  <CardDescription>Add a new product to your inventory</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddProduct} className="space-y-4">
                    <div>
                      <Label htmlFor="productName">Product Name</Label>
                      <Input
                        id="productName"
                        value={newProduct.name}
                        onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                        placeholder="Enter product name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="quantity">Quantity</Label>
                      <Input
                        id="quantity"
                        type="number"
                        value={newProduct.quantity}
                        onChange={(e) => setNewProduct({ ...newProduct, quantity: e.target.value })}
                        placeholder="Enter quantity"
                      />
                    </div>
                    <div>
                      <Label htmlFor="costPrice">Cost Price (₹)</Label>
                      <Input
                        id="costPrice"
                        type="number"
                        step="0.01"
                        value={newProduct.costPrice}
                        onChange={(e) => setNewProduct({ ...newProduct, costPrice: e.target.value })}
                        placeholder="Enter cost price"
                      />
                    </div>
                    <div>
                      <Label htmlFor="sellingPrice">Selling Price (₹)</Label>
                      <Input
                        id="sellingPrice"
                        type="number"
                        step="0.01"
                        value={newProduct.sellingPrice}
                        onChange={(e) => setNewProduct({ ...newProduct, sellingPrice: e.target.value })}
                        placeholder="Enter selling price"
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      {isAddingProduct ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Adding Product...
                        </div>
                      ) : (
                        'Add Product'
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Refill Stock */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <RefreshCw className="w-5 h-5 mr-2" />
                    Refill Stock
                  </CardTitle>
                  <CardDescription>Refill existing product stock</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleRefill} className="space-y-4">
                    <div>
                      <Label htmlFor="refillProduct">Select Product</Label>
                      <Select value={refillData.productId} onValueChange={(value) => setRefillData({ ...refillData, productId: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.product_id} value={product.product_id.toString()}>
                              {product.product_name} (Stock: {product.available_quantity})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="refillQuantity">Refill Quantity</Label>
                      <Input
                        id="refillQuantity"
                        type="number"
                        value={refillData.quantity}
                        onChange={(e) => setRefillData({ ...refillData, quantity: e.target.value })}
                        placeholder="Enter quantity to add"
                      />
                    </div>
                    <Button type="submit" className="w-full">
                      {isRefilling ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Refilling...
                        </div>
                      ) : (
                        'Refill Stock'
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>

            {/* Current Inventory */}
            <Card className="mt-6">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Current Inventory</CardTitle>
                  <CardDescription>Overview of all products in stock</CardDescription>
                </div>
                <Button
                  onClick={loadProducts}
                  variant="outline"
                  size="sm"
                  disabled={isLoading}
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Refresh
                </Button>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-500 mt-2">Loading products...</p>
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-8">
                    <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No products found. Add your first product above.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {products.map((product) => (
                      <div key={product.product_id} className="border rounded-lg p-4 bg-white">
                        <h3 className="font-semibold text-gray-900">{product.product_name}</h3>
                        <div className="mt-2 space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Stock:</span>
                            <Badge variant={product.available_quantity < 10 ? "destructive" : "secondary"}>
                              {product.available_quantity}
                            </Badge>
                          </div>
                          {product.cost_price && (
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-500">Cost:</span>
                              <span className="font-medium">₹{product.cost_price.toLocaleString()}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-500">Selling:</span>
                            <span className="font-medium text-green-600">₹{product.selling_price.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <UserPlus className="w-5 h-5 mr-2" />
                  Add New User
                </CardTitle>
                <CardDescription>Add a new cashier or admin to the system</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddUser} className="space-y-4 max-w-md">
                  <div>
                    <Label htmlFor="userName">Full Name</Label>
                    <Input
                      id="userName"
                      value={newUser.name}
                      onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                      placeholder="Enter full name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="userEmail">Email Address</Label>
                    <Input
                      id="userEmail"
                      type="email"
                      value={newUser.email}
                      onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                      placeholder="Enter email address"
                    />
                  </div>
                  <div>
                    <Label htmlFor="userRole">Role</Label>
                    <Select value={newUser.role} onValueChange={(value) => setNewUser({ ...newUser, role: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="cashier">Cashier</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full">
                    {isAddingUser ? (
                      <div className="flex items-center justify-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Adding User...
                      </div>
                    ) : (
                      'Add User'
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Refill Suggestions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertCircle className="w-5 h-5 mr-2" />
                    Refill Suggestions
                  </CardTitle>
                  <CardDescription>Get suggestions for products that need restocking</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="threshold">Threshold Quantity</Label>
                      <Input
                        id="threshold"
                        type="number"
                        value={threshold}
                        onChange={(e) => setThreshold(e.target.value)}
                        placeholder="Enter minimum stock level"
                      />
                    </div>
                    <Button onClick={handleGetRefillSuggestions} className="w-full">
                      {isGettingRefillSuggestions ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Getting Suggestions...
                        </div>
                      ) : (
                        'Get Suggestions'
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Association Rules */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Association Rules
                  </CardTitle>
                  <CardDescription>Find products frequently bought together</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button onClick={loadDateRange} variant="outline" className="w-full">
                      Load Date Range
                    </Button>
                    <div>
                      <Label htmlFor="startDate">Start Date</Label>
                      <Input
                        id="startDate"
                        type="date"
                        value={associationData.startDate}
                        onChange={(e) => setAssociationData({ ...associationData, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="endDate">End Date</Label>
                      <Input
                        id="endDate"
                        type="date"
                        value={associationData.endDate}
                        onChange={(e) => setAssociationData({ ...associationData, endDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="productSelect">Select Product</Label>
                      <Select value={associationData.productId} onValueChange={(value) => setAssociationData({ ...associationData, productId: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a product" />
                        </SelectTrigger>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.product_id} value={product.product_id.toString()}>
                              {product.product_name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="confidence">Confidence (0-100)</Label>
                      <Input
                        id="confidence"
                        type="number"
                        step="0.1"
                        min="0"
                        max="1"
                        value={associationData.confidence}
                        onChange={(e) => setAssociationData({ ...associationData, confidence: e.target.value })}
                        placeholder="e.g., 50"
                      />
                    </div>
                    <Button onClick={handleGetAssociationRules} className="w-full">
                      {isGettingAssociationRules ? (
                        <div className="flex items-center justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Analyzing...
                        </div>
                      ) : (
                        'Get Association Rules'
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="reports">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* View Transactions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <BarChart3 className="w-5 h-5 mr-2" />
                    Transaction Reports
                  </CardTitle>
                  <CardDescription>View detailed transaction reports and analytics</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button onClick={loadDateRange} variant="outline" className="w-full">
                      Load Available Date Range
                    </Button>
                    <div>
                      <Label htmlFor="reportStartDate">Start Date</Label>
                      <Input
                        id="reportStartDate"
                        type="date"
                        value={transactionData.startDate}
                        onChange={(e) => setTransactionData({ ...transactionData, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="reportEndDate">End Date</Label>
                      <Input
                        id="reportEndDate"
                        type="date"
                        value={transactionData.endDate}
                        onChange={(e) => setTransactionData({ ...transactionData, endDate: e.target.value })}
                      />
                    </div>
                    <Button 
                      onClick={handleViewTransactions} 
                      className="w-full"
                      disabled={isLoadingTransactions}
                    >
                      {isLoadingTransactions ? (
                        <div className="flex items-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Loading...
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <Eye className="w-4 h-4 mr-2" />
                          View Transactions
                        </div>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Generate Graphs */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2" />
                    Generate Graphs
                  </CardTitle>
                  <CardDescription>Generate visual analytics and performance graphs</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <Button onClick={loadDateRange} variant="outline" className="w-full">
                      Load Available Date Range
                    </Button>
                    <div>
                      <Label htmlFor="graphStartDate">Start Date</Label>
                      <Input
                        id="graphStartDate"
                        type="date"
                        value={salesRevenueData.startDate}
                        onChange={(e) => setSalesRevenueData({ ...salesRevenueData, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="graphEndDate">End Date</Label>
                      <Input
                        id="graphEndDate"
                        type="date"
                        value={salesRevenueData.endDate}
                        onChange={(e) => setSalesRevenueData({ ...salesRevenueData, endDate: e.target.value })}
                      />
                    </div>
                    
                    <div className="space-y-2">
                      <Button 
                        onClick={handleSalesRevenue}
                        className="w-full bg-green-600 hover:bg-green-700"
                        disabled={isLoadingSalesGraph || !salesRevenueData.startDate || !salesRevenueData.endDate}
                      >
                        {isLoadingSalesGraph ? (
                          <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Loading...
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Sales Revenue
                          </div>
                        )}
                      </Button>
                      
                      <Button 
                        onClick={handlePurchaseCost}
                        className="w-full bg-red-600 hover:bg-red-700"
                        disabled={isLoadingPurchaseCost || !salesRevenueData.startDate || !salesRevenueData.endDate}
                      >
                        {isLoadingPurchaseCost ? (
                          <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Loading...
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <TrendingUp className="w-4 h-4 mr-2 rotate-180" />
                            Purchase Cost
                          </div>
                        )}
                      </Button>

                      <Button 
                        onClick={handleGetGrossProfit} 
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white"
                        disabled={isLoadingGrossProfit || !grossProfitData.startDate || !grossProfitData.endDate}
                      >
                        {isLoadingGrossProfit ? (
                          <div className="flex items-center">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                            Loading...
                          </div>
                        ) : (
                          <div className="flex items-center">
                            <TrendingUp className="w-4 h-4 mr-2" />
                            Gross Profit
                          </div>
                        )}
                      </Button>
                      
                      <Button 
                        variant="outline"
                        className="w-full"
                        disabled
                      >
                        Product Performance (Coming Soon)
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Refill Suggestions Dialog */}
      <Dialog open={showRefillDialog} onOpenChange={setShowRefillDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Refill Suggestions</DialogTitle>
            <DialogDescription>
              Products with stock below threshold of {threshold}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="mt-4 h-[60vh] pr-2">
            {refillSuggestions.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No products need refilling at this threshold.</p>
            ) : (
              <div className="space-y-3">
                {refillSuggestions.map((item) => (
                  <div key={item.product_id} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-sm text-gray-500">Product ID: {item.product_id}</p>
                    </div>
                    <Badge variant="destructive">
                      {item.available_quantity} left
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Association Rules Dialog */}
      <Dialog open={showAssociationDialog} onOpenChange={setShowAssociationDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Association Rules Results</DialogTitle>
            <DialogDescription>
              Products frequently bought together
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="mt-4 h-[60vh] pr-2">
            {associationResults.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No association rules found for the selected criteria.</p>
            ) : (
              <div className="space-y-3">
                {associationResults.map((item) => (
                  <div key={item.product_id} className="flex justify-between items-center p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{item.product_name}</p>
                      <p className="text-sm text-gray-500">Product ID: {item.product_id}</p>
                    </div>
                    <Badge variant="secondary">
                      {(item.confidence * 100).toFixed(1)}% confidence
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* View Transactions Dialog */}
      <Dialog open={showTransactionsDialog} onOpenChange={setShowTransactionsDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Transaction History</DialogTitle>
            <DialogDescription>
              Transactions from {transactionData.startDate} to {transactionData.endDate}
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="h-[60vh] mt-4">
            {transactions.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No transactions found for the selected date range.</p>
            ) : (
              <div className="space-y-4">
                {transactions.map((group, index) => (
                  <Card key={index} className="border border-gray-200">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-sm font-medium text-gray-600">
                          Transaction #{index + 1}
                        </CardTitle>
                        <Badge variant="outline" className="text-xs">
                          {new Date(group.timestamp).toLocaleString()}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="space-y-2">
                        {group.items.map((item, itemIndex) => (
                          <div key={itemIndex} className="flex justify-between items-center py-2 border-b border-gray-100 last:border-b-0">
                            <div className="flex-1">
                              <p className="font-medium text-sm">{item.product_name}</p>
                              <p className="text-xs text-gray-500">Product ID: {item.product_id}</p>
                            </div>
                            <div className="text-right">
                              <div className="flex items-center justify-end space-x-2 mb-1">
                                <p className="text-sm font-medium">Qty: {item.quantity}</p>
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${
                                    item.money_status === 'in' 
                                      ? 'text-green-600 border-green-200 bg-green-50' 
                                      : 'text-red-600 border-red-200 bg-red-50'
                                  }`}
                                >
                                  {item.money_status}
                                </Badge>
                              </div>
                              <p className={`text-sm font-medium ${
                                item.money_status === 'in' ? 'text-green-600' : 'text-red-600'
                              }`}>
                                ₹{(item.amount * item.quantity).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                        <div className="pt-2 border-t border-gray-200">
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-gray-900">Total:</span>
                            <span className="font-bold text-green-600">
                              ₹{group.items.reduce((sum, item) => sum + (item.amount * item.quantity), 0).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Sales Revenue Graph Dialog */}
      <Dialog open={showSalesGraphDialog} onOpenChange={setShowSalesGraphDialog}>
        <DialogContent className="max-w-5xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
              Sales Revenue Graph
            </DialogTitle>
            <DialogDescription>
              Daily sales revenue from {salesRevenueData.startDate} to {salesRevenueData.endDate}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6">
            {salesGraphData.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No sales data available for the selected date range.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <Card className="bg-green-50 border-green-200">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-green-600 font-medium">Total Revenue</p>
                        <p className="text-2xl font-bold text-green-700">
                          ₹{salesGraphData.reduce((sum, item) => sum + item.value, 0).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-blue-50 border-blue-200">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-blue-600 font-medium">Average Daily</p>
                        <p className="text-2xl font-bold text-blue-700">
                          ₹{Math.round(salesGraphData.reduce((sum, item) => sum + item.value, 0) / salesGraphData.length).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-purple-50 border-purple-200">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-purple-600 font-medium">Peak Day</p>
                        <p className="text-2xl font-bold text-purple-700">
                          ₹{Math.max(...salesGraphData.map(item => item.value)).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Chart */}
                <Card>
                  <CardContent className="p-6">
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsLineChart
                          data={salesGraphData}
                          margin={{
                            top: 20,
                            right: 30,
                            left: 20,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis 
                            dataKey="date" 
                            stroke="#666"
                            fontSize={12}
                            tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          />
                          <YAxis 
                            stroke="#666"
                            fontSize={12}
                            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                          />
                          <Tooltip 
                            formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Revenue']}
                            labelFormatter={(date) => new Date(date).toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                            contentStyle={{
                              backgroundColor: 'white',
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#16a34a" 
                            strokeWidth={3}
                            dot={{ fill: '#16a34a', strokeWidth: 2, r: 4 }}
                            activeDot={{ r: 6, stroke: '#16a34a', strokeWidth: 2 }}
                          />
                        </RechartsLineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Purchase Cost Graph Dialog */}
      <Dialog open={showPurchaseCostDialog} onOpenChange={setShowPurchaseCostDialog}>
        <DialogContent className="max-w-5xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-red-600 rotate-180" />
              Purchase Cost Graph
            </DialogTitle>
            <DialogDescription>
              Daily purchase costs from {salesRevenueData.startDate} to {salesRevenueData.endDate}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6">
            {purchaseCostData.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No purchase cost data available for the selected date range.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <Card className="bg-red-50 border-red-200">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-red-600 font-medium">Total Cost</p>
                        <p className="text-2xl font-bold text-red-700">
                          ₹{purchaseCostData.reduce((sum, item) => sum + item.value, 0).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-orange-50 border-orange-200">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-orange-600 font-medium">Average Daily</p>
                        <p className="text-2xl font-bold text-orange-700">
                          ₹{Math.round(purchaseCostData.reduce((sum, item) => sum + item.value, 0) / purchaseCostData.length).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-amber-50 border-amber-200">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-amber-600 font-medium">Peak Day</p>
                        <p className="text-2xl font-bold text-amber-700">
                          ₹{Math.max(...purchaseCostData.map(item => item.value)).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Chart */}
                <Card>
                  <CardContent className="p-6">
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsLineChart
                          data={purchaseCostData}
                          margin={{
                            top: 20,
                            right: 30,
                            left: 20,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis 
                            dataKey="date" 
                            stroke="#666"
                            fontSize={12}
                            tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          />
                          <YAxis 
                            stroke="#666"
                            fontSize={12}
                            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                          />
                          <Tooltip 
                            formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Cost']}
                            labelFormatter={(date) => new Date(date).toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                            contentStyle={{
                              backgroundColor: 'white',
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#dc2626" 
                            strokeWidth={3}
                            dot={{ fill: '#dc2626', strokeWidth: 2, r: 4 }}
                            activeDot={{ r: 6, stroke: '#dc2626', strokeWidth: 2 }}
                          />
                        </RechartsLineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Gross Profit Graph Dialog */}
      <Dialog open={showGrossProfitDialog} onOpenChange={setShowGrossProfitDialog}>
        <DialogContent className="max-w-5xl max-h-[85vh]">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
              Gross Profit Graph
            </DialogTitle>
            <DialogDescription>
              Daily gross profit from {grossProfitData.startDate} to {grossProfitData.endDate}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-6">
            {grossProfitGraphData.length === 0 ? (
              <div className="text-center py-12">
                <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No gross profit data available for the selected date range.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <Card className="bg-purple-50 border-purple-200">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-purple-600 font-medium">Total Profit</p>
                        <p className="text-2xl font-bold text-purple-700">
                          ₹{grossProfitGraphData.reduce((sum, item) => sum + item.value, 0).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-indigo-50 border-indigo-200">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-indigo-600 font-medium">Average Daily</p>
                        <p className="text-2xl font-bold text-indigo-700">
                          ₹{Math.round(grossProfitGraphData.reduce((sum, item) => sum + item.value, 0) / grossProfitGraphData.length).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-violet-50 border-violet-200">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <p className="text-sm text-violet-600 font-medium">Peak Day</p>
                        <p className="text-2xl font-bold text-violet-700">
                          ₹{Math.max(...grossProfitGraphData.map(item => item.value)).toLocaleString()}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Chart */}
                <Card>
                  <CardContent className="p-6">
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <RechartsLineChart
                          data={grossProfitGraphData}
                          margin={{
                            top: 20,
                            right: 30,
                            left: 20,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                          <XAxis 
                            dataKey="date" 
                            stroke="#666"
                            fontSize={12}
                            tickFormatter={(date) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          />
                          <YAxis 
                            stroke="#666"
                            fontSize={12}
                            tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}K`}
                          />
                          <Tooltip 
                            formatter={(value: number) => [`₹${value.toLocaleString()}`, 'Profit']}
                            labelFormatter={(date) => new Date(date).toLocaleDateString('en-US', { 
                              weekday: 'long', 
                              year: 'numeric', 
                              month: 'long', 
                              day: 'numeric' 
                            })}
                            contentStyle={{
                              backgroundColor: 'white',
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px',
                              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                          <Line 
                            type="monotone" 
                            dataKey="value" 
                            stroke="#9333ea" 
                            strokeWidth={3}
                            dot={{ fill: '#9333ea', strokeWidth: 2, r: 4 }}
                            activeDot={{ r: 6, stroke: '#9333ea', strokeWidth: 2 }}
                          />
                        </RechartsLineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};