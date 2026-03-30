import { useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';

import { financeAPI } from 'src/utils/finance-api';
import { type Category, type PaymentMethod, type FinancialRecordType } from 'src/utils/finance-api';

import { DashboardContent } from 'src/layouts/dashboard';

type NewFinancialRecordViewProps = {
  type: FinancialRecordType;
  title: string;
  backPath: string;
};

export function NewFinancialRecordView({ type, title, backPath }: NewFinancialRecordViewProps) {
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    amount: '',
    description: '',
    installmentsTotal: '1',
    date: new Date().toISOString().slice(0, 10),
    expireAt: '',
    categoryId: '',
    paymentMethodId: '',
  });

  useEffect(() => {
    const loadDependencies = async () => {
      try {
        const [categoriesData, paymentMethodsData] = await Promise.all([
          financeAPI.listCategories(),
          financeAPI.listPaymentMethods(),
        ]);

        setCategories(categoriesData);
        setPaymentMethods(paymentMethodsData);

        if (categoriesData.length) {
          setFormData((prev) => ({ ...prev, categoryId: String(categoriesData[0].id) }));
        }

        if (paymentMethodsData.length) {
          setFormData((prev) => ({ ...prev, paymentMethodId: String(paymentMethodsData[0].id) }));
        }
      } catch {
        setError('Nao foi possivel carregar categorias e formas de pagamento.');
      }
    };

    loadDependencies();
  }, []);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLInputElement>
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!formData.title.trim()) {
      setError('Titulo e obrigatorio.');
      return;
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      setError('Informe um valor maior que zero.');
      return;
    }

    if (!formData.categoryId || !formData.paymentMethodId) {
      setError('Selecione categoria e forma de pagamento.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await financeAPI.createFinancialRecord({
        title: formData.title,
        type,
        amount: Number(formData.amount),
        description: formData.description,
        installmentsTotal: Number(formData.installmentsTotal || 1),
        date: new Date(formData.date).toISOString(),
        expireAt: formData.expireAt ? new Date(formData.expireAt).toISOString() : undefined,
        categoryId: Number(formData.categoryId),
        paymentMethodId: Number(formData.paymentMethodId),
      });

      router.push(backPath);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Erro ao salvar lancamento.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          {title}
        </Typography>

        <Button variant="outlined" color="inherit" onClick={() => router.push(backPath)}>
          Voltar
        </Button>
      </Box>

      <Card sx={{ p: 3 }}>
        <Stack spacing={3}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField name="title" label="Titulo" value={formData.title} onChange={handleChange} />

          <TextField
            name="amount"
            type="number"
            label="Valor"
            value={formData.amount}
            onChange={handleChange}
          />

          <TextField
            name="description"
            label="Descricao"
            multiline
            minRows={3}
            value={formData.description}
            onChange={handleChange}
          />

          <TextField
            name="installmentsTotal"
            type="number"
            label="Quantidade de parcelas"
            value={formData.installmentsTotal}
            onChange={handleChange}
          />

          <TextField name="date" type="date" label="Data" value={formData.date} onChange={handleChange} />

          <TextField
            name="expireAt"
            type="date"
            label="Vencimento"
            value={formData.expireAt}
            onChange={handleChange}
          />

          <TextField
            select
            name="categoryId"
            label="Categoria"
            value={formData.categoryId}
            onChange={handleChange}
          >
            {categories.map((category) => (
              <MenuItem key={category.id} value={String(category.id)}>
                {category.name}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            select
            name="paymentMethodId"
            label="Forma de pagamento"
            value={formData.paymentMethodId}
            onChange={handleChange}
          >
            {paymentMethods.map((paymentMethod) => (
              <MenuItem key={paymentMethod.id} value={String(paymentMethod.id)}>
                {paymentMethod.name}
              </MenuItem>
            ))}
          </TextField>

          <Button variant="contained" color="inherit" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Salvando...' : 'Salvar'}
          </Button>
        </Stack>
      </Card>
    </DashboardContent>
  );
}
