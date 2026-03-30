const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

export type FinancialRecordType = 'income' | 'expense';

export interface Category {
  id: number;
  name: string;
  userId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentMethod {
  id: number;
  name: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface FinancialRecord {
  id: number;
  title: string;
  type: FinancialRecordType;
  amount: number;
  description: string;
  installmentsTotal: number;
  installmentNumber: number;
  installmentGroup?: string;
  date: string;
  expireAt?: string;
  paid: boolean;
  paidAt?: string | null;
  categoryId: number;
  paymentMethodId: number;
  userId: number;
  createdAt: string;
  updatedAt: string;
}

export interface FinancialRecordListMeta {
  page: number;
  perPage: number;
  totalItems: number;
  totalPages: number;
  totalAmount: number;
}

export interface ListFinancialRecordsResponse {
  items: FinancialRecord[];
  meta: FinancialRecordListMeta;
}

export interface CreateCategoryPayload {
  name: string;
}

export interface CreateFinancialRecordPayload {
  title: string;
  type: FinancialRecordType;
  amount: number;
  description: string;
  installmentsTotal: number;
  date: string;
  expireAt?: string;
  categoryId: number;
  paymentMethodId: number;
}

export interface UpdateFinancialRecordPayload {
  title: string;
  type: FinancialRecordType;
  amount: number;
  description: string;
  date: string;
  expireAt?: string;
  categoryId: number;
  paymentMethodId: number;
}

export type ListFinancialRecordsParams = {
  page?: number;
  perPage?: number;
  type?: FinancialRecordType;
  month?: number;
  year?: number;
  search?: string;
  paid?: boolean;
  categoryId?: number;
  paymentMethodId?: number;
};

class FinanceAPI {
  private getAuthHeaders() {
    const token = localStorage.getItem('accessToken');

    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };
  }

  private async parseResponse<T>(response: Response, defaultMessage: string): Promise<T> {
    if (!response.ok) {
      let message = defaultMessage;

      try {
        const error = await response.json();
        message = error?.message || defaultMessage;
      } catch {
        message = defaultMessage;
      }

      throw new Error(message);
    }

    return response.json();
  }

  async listCategories(): Promise<Category[]> {
    const response = await fetch(`${API_URL}/categories`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    return this.parseResponse<Category[]>(response, 'Erro ao listar categorias');
  }

  async createCategory(payload: CreateCategoryPayload): Promise<Category> {
    const response = await fetch(`${API_URL}/categories`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    return this.parseResponse<Category>(response, 'Erro ao criar categoria');
  }

  async listPaymentMethods(): Promise<PaymentMethod[]> {
    const response = await fetch(`${API_URL}/payment-methods`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    return this.parseResponse<PaymentMethod[]>(response, 'Erro ao listar formas de pagamento');
  }

  async listFinancialRecords(
    params?: ListFinancialRecordsParams
  ): Promise<ListFinancialRecordsResponse> {
    const query = new URLSearchParams();
    if (params?.page != null) query.set('page', String(params.page));
    if (params?.perPage != null) query.set('perPage', String(params.perPage));
    if (params?.type) query.set('type', params.type);
    if (params?.month != null) query.set('month', String(params.month));
    if (params?.year != null) query.set('year', String(params.year));
    if (params?.search) query.set('search', params.search);
    if (params?.paid != null) query.set('paid', String(params.paid));
    if (params?.categoryId != null) query.set('categoryId', String(params.categoryId));
    if (params?.paymentMethodId != null)
      query.set('paymentMethodId', String(params.paymentMethodId));

    const url = `${API_URL}/financial-records${query.toString() ? `?${query.toString()}` : ''}`;
    const response = await fetch(url, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });

    return this.parseResponse<ListFinancialRecordsResponse>(response, 'Erro ao listar lançamentos');
  }

  async createFinancialRecord(payload: CreateFinancialRecordPayload): Promise<FinancialRecord[]> {
    const response = await fetch(`${API_URL}/financial-records`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    return this.parseResponse<FinancialRecord[]>(response, 'Erro ao criar lançamento');
  }

  async updateFinancialRecord(
    id: number,
    payload: UpdateFinancialRecordPayload
  ): Promise<FinancialRecord> {
    const response = await fetch(`${API_URL}/financial-records/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    return this.parseResponse<FinancialRecord>(response, 'Erro ao atualizar lançamento');
  }

  async patchFinancialRecordStatus(id: number, paid: boolean): Promise<FinancialRecord> {
    const response = await fetch(`${API_URL}/financial-records/${id}/status`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ paid }),
    });

    return this.parseResponse<FinancialRecord>(response, 'Erro ao atualizar status do lançamento');
  }

  async patchManyFinancialRecordStatus(
    ids: number[],
    paid: boolean
  ): Promise<{ updatedCount: number }> {
    const response = await fetch(`${API_URL}/financial-records/status/many`, {
      method: 'PATCH',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ ids, paid }),
    });

    return this.parseResponse<{ updatedCount: number }>(
      response,
      'Erro ao atualizar status em lote'
    );
  }

  async duplicateMonth(
    referenceYear: number,
    referenceMonth: number,
    targetYear: number,
    targetMonth: number
  ): Promise<FinancialRecord[]> {
    const query = new URLSearchParams({
      referenceYear: String(referenceYear),
      referenceMonth: String(referenceMonth),
      targetYear: String(targetYear),
      targetMonth: String(targetMonth),
    });

    const response = await fetch(`${API_URL}/financial-records/duplicate-month?${query}`, {
      method: 'POST',
      headers: this.getAuthHeaders(),
    });

    return this.parseResponse<FinancialRecord[]>(response, 'Erro ao duplicar mês');
  }
}

export const financeAPI = new FinanceAPI();