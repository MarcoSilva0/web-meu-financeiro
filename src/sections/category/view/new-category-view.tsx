import { useState } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Alert from '@mui/material/Alert';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

import { useRouter } from 'src/routes/hooks';

import { financeAPI } from 'src/utils/finance-api';

import { DashboardContent } from 'src/layouts/dashboard';

export function NewCategoryView() {
  const router = useRouter();

  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    if (!name.trim()) {
      setError('Nome da categoria e obrigatorio.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await financeAPI.createCategory({ name: name.trim() });
      router.push('/categorias');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Erro ao criar categoria.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardContent>
      <Box sx={{ mb: 5, display: 'flex', alignItems: 'center' }}>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Nova categoria
        </Typography>

        <Button variant="outlined" color="inherit" onClick={() => router.push('/categorias')}>
          Voltar
        </Button>
      </Box>

      <Card sx={{ p: 3 }}>
        <Stack spacing={3}>
          {error && <Alert severity="error">{error}</Alert>}

          <TextField
            label="Nome da categoria"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />

          <Button variant="contained" color="inherit" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Salvando...' : 'Salvar categoria'}
          </Button>
        </Stack>
      </Card>
    </DashboardContent>
  );
}
