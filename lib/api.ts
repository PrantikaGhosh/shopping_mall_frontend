const BASE_URL = 'https://server.uemcseaiml.org/jeet-mart';

export interface SendOtpResponse {
  message: string;
}

export interface ValidateOtpResponse {
  auth_token: string;
  role: string;
}

export interface AddProductRequest {
  email: string;
  auth_token: string;
  product_name: string;
  quantity: number;
  cost_price: number;
  selling_price: number;
}

export interface AddProductResponse {
  message: string;
  product_id: number;
}

export interface FetchProductsRequest {
  email: string;
  auth_token: string;
}

export interface ProductItem {
  product_id: number;
  product_name: string;
  available_quantity: number;
  selling_price: number;
  cost_price?: number; // Only visible to admins
}

export interface FetchProductsResponse {
  products: ProductItem[];
}

export interface RefillRequest {
  email: string;
  auth_token: string;
  product_id: number;
  refill_quantity: number;
}

export interface RefillResponse {
  message: string;
}

export interface AddUserRequest {
  email: string;
  auth_token: string;
  name: string;
  new_email: string;
  role: string;
}

export interface AddUserResponse {
  message: string;
  user_id: number;
}

export interface RefillSuggestionRequest {
  email: string;
  auth_token: string;
  threshold: number;
}

export interface RefillItem {
  product_id: number;
  product_name: string;
  available_quantity: number;
}

export interface RefillSuggestionResponse {
  suggestions: RefillItem[];
}

export interface AssociationRequest {
  email: string;
  auth_token: string;
  start_date: string;
  end_date: string;
  product_id: number;
  confidence: number;
}

export interface AssociationItem {
  product_id: number;
  product_name: string;
  confidence: number;
}

export interface AssociationResponse {
  recommendations: AssociationItem[];
}

export interface TransactionDateRangeRequest {
  email: string;
  auth_token: string;
}

export interface TransactionDateRangeResponse {
  start_date: string;
  end_date: string;
}

export interface ViewTransactionsRequest {
  email: string;
  auth_token: string;
  start_date: string;
  end_date: string;
}

export interface TransactionItem {
  product_id: number;
  product_name: string;
  money_status: string;
  quantity: number;
  amount: number;
}

export interface TransactionGroup {
  timestamp: string;
  items: TransactionItem[];
}

export interface ViewTransactionsResponse {
  transactions: TransactionGroup[];
}

export interface SellItem {
  product_id: number;
  quantity: number;
}

export interface SellProductRequest {
  email: string;
  auth_token: string;
  items: SellItem[];
}

export interface SellProductResponse {
  bill_amount: number;
}

export interface DateRangeRequest {
  email: string;
  auth_token: string;
  start_date: string;
  end_date: string;
}

export interface DataPoint {
  date: string;
  value: number;
}

export interface GraphResponse {
  data: DataPoint[];
}

export const sendOtp = async (email: string): Promise<SendOtpResponse> => {
  const response = await fetch(`${BASE_URL}/user/send-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to send OTP');
  }

  return response.json();
};

export const validateOtp = async (email: string, otp: number): Promise<ValidateOtpResponse> => {
  const response = await fetch(`${BASE_URL}/user/validate-otp`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, otp }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to validate OTP');
  }

  return response.json();
};

export const addProduct = async (productData: AddProductRequest): Promise<AddProductResponse> => {
  const response = await fetch(`${BASE_URL}/inventory/add-product`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(productData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to add product');
  }

  return response.json();
};

export const fetchProducts = async (requestData: FetchProductsRequest): Promise<FetchProductsResponse> => {
  const response = await fetch(`${BASE_URL}/inventory/fetch-products`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch products');
  }

  return response.json();
};

export const refillStock = async (refillData: RefillRequest): Promise<RefillResponse> => {
  const response = await fetch(`${BASE_URL}/inventory/refill`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(refillData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to refill stock');
  }

  return response.json();
};

export const addUser = async (userData: AddUserRequest): Promise<AddUserResponse> => {
  const response = await fetch(`${BASE_URL}/user/add-user`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to add user');
  }

  return response.json();
};

export const getRefillSuggestions = async (requestData: RefillSuggestionRequest): Promise<RefillSuggestionResponse> => {
  const response = await fetch(`${BASE_URL}/inventory/refill-suggestions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to get refill suggestions');
  }

  return response.json();
};

export const getAssociationRules = async (requestData: AssociationRequest): Promise<AssociationResponse> => {
  const response = await fetch(`${BASE_URL}/reports/association`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to get association rules');
  }

  return response.json();
};

export const getTransactionDateRange = async (requestData: TransactionDateRangeRequest): Promise<TransactionDateRangeResponse> => {
  const response = await fetch(`${BASE_URL}/reports/transaction-dates`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to get transaction date range');
  }

  return response.json();
};

export const viewTransactions = async (requestData: ViewTransactionsRequest): Promise<ViewTransactionsResponse> => {
  const response = await fetch(`${BASE_URL}/reports/view-transactions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch transactions');
  }

  return response.json();
};

export const sellProducts = async (sellData: SellProductRequest): Promise<SellProductResponse> => {
  const response = await fetch(`${BASE_URL}/inventory/sell`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(sellData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to process sale');
  }

  return response.json();
};

export const getSalesRevenue = async (requestData: DateRangeRequest): Promise<GraphResponse> => {
  const response = await fetch(`${BASE_URL}/reports/sales-revenue`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to get sales revenue data');
  }

  return response.json();
};

export const getPurchaseCost = async (requestData: DateRangeRequest): Promise<GraphResponse> => {
  const response = await fetch(`${BASE_URL}/reports/purchase-cost`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to get purchase cost data');
  }

  return response.json();
};

export const getGrossProfit = async (requestData: DateRangeRequest): Promise<GraphResponse> => {
  const response = await fetch(`${BASE_URL}/reports/gross-profit`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to get gross profit data');
  }

  return response.json();
};